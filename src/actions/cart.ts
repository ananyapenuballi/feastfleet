"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { optionsSignature } from "@/lib/cart/options-key";
import {
  buildSnapshotsFromSelection,
  type OptionGroupForValidation,
} from "@/lib/cart/validate-options";
import { getCartForUser, serializeCartForClient, type SerializedCart } from "@/lib/data/cart";
import { prisma } from "@/lib/prisma";
import type { SelectedOptionSnapshot } from "@/types/cart";

function revalidateCartPaths() {
  revalidatePath("/cart");
  revalidatePath("/restaurants");
  revalidatePath("/checkout");
  revalidatePath("/orders");
}

function toValidationGroups(
  groups: {
    id: string;
    name: string;
    isRequired: boolean;
    minChoices: number;
    maxChoices: number;
    options: { id: string; name: string; priceModifier: unknown; isAvailable: boolean }[];
  }[]
): OptionGroupForValidation[] {
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    isRequired: g.isRequired,
    minChoices: g.minChoices,
    maxChoices: g.maxChoices,
    options: g.options.map((o) => ({
      id: o.id,
      name: o.name,
      priceModifier: o.priceModifier,
      isAvailable: o.isAvailable,
    })),
  }));
}

function selectionRecordFromSnapshots(snapshots: SelectedOptionSnapshot[]): Record<string, string[]> {
  const rec: Record<string, string[]> = {};
  for (const s of snapshots) {
    if (!rec[s.groupId]) rec[s.groupId] = [];
    rec[s.groupId].push(s.optionId);
  }
  return rec;
}

const guestImportLineSchema = z.object({
  menuItemId: z.string(),
  quantity: z.number().int().min(1).max(99),
  specialInstructions: z.string().max(500).nullable().optional(),
  selectedOptions: z.array(
    z.object({
      groupId: z.string(),
      groupName: z.string(),
      optionId: z.string(),
      optionName: z.string(),
      priceModifier: z.string(),
    })
  ),
});

const guestImportSchema = z.object({
  restaurantId: z.string(),
  lines: z.array(guestImportLineSchema).min(1),
});

export type AddToCartResult =
  | { ok: true }
  | { ok: false; message: string }
  | { ok: false; code: "CROSS_RESTAURANT"; restaurantName: string };

export async function getCartCountAction(): Promise<{ count: number }> {
  const userId = await getUserIdInAction();
  if (!userId) return { count: 0 };
  const agg = await prisma.cartItem.aggregate({
    where: { cart: { userId } },
    _sum: { quantity: true },
  });
  return { count: agg._sum.quantity ?? 0 };
}

export async function getCartBundleAction(): Promise<SerializedCart | null> {
  const userId = await getUserIdInAction();
  if (!userId) return null;
  const cart = await getCartForUser(userId);
  if (!cart) return null;
  return serializeCartForClient(cart);
}

export async function addToCartAction(input: {
  menuItemId: string;
  quantity: number;
  specialInstructions?: string | null;
  selectedOptions: SelectedOptionSnapshot[];
  replaceExistingRestaurant?: boolean;
}): Promise<AddToCartResult> {
  const userId = await getUserIdInAction();
  if (!userId) {
    return { ok: false, message: "Sign in to save your cart to your account." };
  }
  const qty = Math.min(99, Math.max(1, Math.floor(Number(input.quantity))));

  const menuItem = await prisma.menuItem.findFirst({
    where: {
      id: input.menuItemId,
      isAvailable: true,
      restaurant: { isActive: true, status: "ACTIVE" },
    },
    include: {
      restaurant: { select: { id: true, name: true } },
      optionGroups: {
        orderBy: { sortOrder: "asc" },
        include: {
          options: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
        },
      },
    },
  });

  if (!menuItem) {
    return { ok: false, message: "This item is not available." };
  }

  const groups = toValidationGroups(menuItem.optionGroups);
  const selection = selectionRecordFromSnapshots(input.selectedOptions);
  const built = buildSnapshotsFromSelection(groups, selection);
  if (!built.ok) return { ok: false, message: built.message };

  const snapshots = built.snapshots;
  const sig = optionsSignature(snapshots);

  let cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId, restaurantId: menuItem.restaurantId },
    update: {},
    include: { items: true },
  });

  if (cart.items.length > 0 && cart.restaurantId && cart.restaurantId !== menuItem.restaurantId) {
    if (!input.replaceExistingRestaurant) {
      const other = await prisma.restaurant.findUnique({
        where: { id: cart.restaurantId },
        select: { name: true },
      });
      return {
        ok: false,
        code: "CROSS_RESTAURANT",
        restaurantName: other?.name ?? "Another restaurant",
      };
    }
    await prisma.$transaction([
      prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
      prisma.cart.update({
        where: { id: cart.id },
        data: { restaurantId: menuItem.restaurantId },
      }),
    ]);
    cart = await prisma.cart.findUniqueOrThrow({
      where: { id: cart.id },
      include: { items: true },
    });
  }

  if (cart.items.length === 0) {
    await prisma.cart.update({
      where: { id: cart.id },
      data: { restaurantId: menuItem.restaurantId },
    });
  }

  const fresh = await prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: { items: true },
  });

  const match = fresh.items.find(
    (row) =>
      row.menuItemId === menuItem.id &&
      optionsSignature((row.selectedOptions as SelectedOptionSnapshot[] | null) ?? []) === sig
  );

  if (match) {
    await prisma.cartItem.update({
      where: { id: match.id },
      data: { quantity: match.quantity + qty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        menuItemId: menuItem.id,
        quantity: qty,
        specialInstructions: input.specialInstructions?.trim() || null,
        selectedOptions: snapshots.length ? (snapshots as unknown as object[]) : undefined,
      },
    });
  }

  revalidateCartPaths();
  return { ok: true };
}

export async function updateCartItemQuantityAction(
  cartItemId: string,
  quantity: number
): Promise<{ ok: boolean; message?: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "Unauthorized" };

  const q = Math.min(99, Math.max(1, Math.floor(quantity)));
  const row = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
  });
  if (!row) return { ok: false, message: "Item not found." };

  await prisma.cartItem.update({ where: { id: cartItemId }, data: { quantity: q } });
  revalidateCartPaths();
  return { ok: true };
}

export async function removeCartItemAction(cartItemId: string): Promise<{ ok: boolean; message?: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "Unauthorized" };

  const row = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
  });
  if (!row) return { ok: false, message: "Item not found." };

  await prisma.cartItem.delete({ where: { id: cartItemId } });

  const remaining = await prisma.cartItem.count({ where: { cartId: row.cartId } });
  if (remaining === 0) {
    await prisma.cart.update({ where: { id: row.cartId }, data: { restaurantId: null } });
  }

  revalidateCartPaths();
  return { ok: true };
}

export async function clearCartAction(): Promise<{ ok: boolean }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false };

  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return { ok: true };

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  await prisma.cart.update({ where: { id: cart.id }, data: { restaurantId: null } });
  revalidateCartPaths();
  return { ok: true };
}

export async function importGuestCartAction(payload: unknown): Promise<{ ok: boolean; message?: string }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "Unauthorized" };

  const parsed = guestImportSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, message: "Invalid cart payload." };

  const { restaurantId, lines } = parsed.data;

  const existing = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });

  if (existing && existing.items.length > 0) {
    return { ok: false, message: "Account cart already has items." };
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId, restaurantId },
    update: { restaurantId },
  });

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  for (const line of lines) {
    const menuItem = await prisma.menuItem.findFirst({
      where: {
        id: line.menuItemId,
        restaurantId,
        isAvailable: true,
      },
      include: {
        optionGroups: {
          orderBy: { sortOrder: "asc" },
          include: {
            options: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });
    if (!menuItem) continue;

    const groups = toValidationGroups(menuItem.optionGroups);
    const selection = selectionRecordFromSnapshots(line.selectedOptions);
    const built = buildSnapshotsFromSelection(groups, selection);
    if (!built.ok) continue;

    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        menuItemId: menuItem.id,
        quantity: line.quantity,
        specialInstructions: line.specialInstructions?.trim() || null,
        selectedOptions: built.snapshots.length ? (built.snapshots as unknown as object[]) : undefined,
      },
    });
  }

  revalidateCartPaths();
  return { ok: true };
}
