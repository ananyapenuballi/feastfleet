"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { Prisma, RestaurantStatus, UserRole } from "@prisma/client";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import {
  getStaffRoleForRestaurant,
  staffCanEditRestaurantVisibility,
  userHasStaffAccessToRestaurant,
} from "@/lib/data/restaurant-staff";
import { prisma } from "@/lib/prisma";

type ActionResult = { ok: true } | { ok: false; message: string };

async function revalidateRestaurantPaths(restaurantId: string) {
  const r = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { slug: true },
  });
  revalidatePath("/restaurant/settings");
  revalidatePath("/restaurant/menu");
  revalidatePath("/restaurant/dashboard");
  revalidatePath("/restaurant/orders");
  if (r?.slug) {
    revalidatePath(`/restaurants/${r.slug}`);
  }
  revalidatePath("/restaurants");
  revalidatePath("/offers");
}

export async function updateRestaurantSettingsAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (user?.role !== UserRole.RESTAURANT_STAFF) {
    return { ok: false, message: "Not authorized." };
  }

  const baseSchema = z.object({
    restaurantId: z.string().cuid(),
    description: z.string().trim().min(1).max(4000),
    openingHoursSummary: z.string().trim().min(1).max(500),
    deliveryFee: z.string().trim().min(1).max(20),
    minimumOrder: z.string().trim().max(20).optional().nullable().or(z.literal("")),
    freeDelivery: z.boolean(),
    promoLabel: z.string().max(500),
    promoHeadline: z.string().max(500),
    isActive: z.boolean().optional(),
    status: z.nativeEnum(RestaurantStatus).optional(),
  });

  const parsed = baseSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check your inputs." };

  const d = parsed.data;
  if (!(await userHasStaffAccessToRestaurant(userId, d.restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const role = await getStaffRoleForRestaurant(userId, d.restaurantId);
  if (!role) return { ok: false, message: "Not authorized for this restaurant." };

  let deliveryFee: Prisma.Decimal;
  try {
    deliveryFee = new Prisma.Decimal(d.deliveryFee);
  } catch {
    return { ok: false, message: "Invalid delivery fee." };
  }
  if (deliveryFee.lt(0) || deliveryFee.gt(new Prisma.Decimal("999.99"))) {
    return { ok: false, message: "Delivery fee out of range." };
  }

  let minimumOrder: Prisma.Decimal | null = null;
  const minRaw = d.minimumOrder?.trim();
  if (minRaw) {
    try {
      minimumOrder = new Prisma.Decimal(minRaw);
    } catch {
      return { ok: false, message: "Invalid minimum order." };
    }
    if (minimumOrder.lt(0) || minimumOrder.gt(new Prisma.Decimal("99999.99"))) {
      return { ok: false, message: "Minimum order out of range." };
    }
  }

  const visibilityPatch: { isActive?: boolean; status?: RestaurantStatus } = {};
  if (d.isActive !== undefined || d.status !== undefined) {
    if (!staffCanEditRestaurantVisibility(role)) {
      return { ok: false, message: "Only owners and managers can change listing visibility." };
    }
    if (d.isActive !== undefined) visibilityPatch.isActive = d.isActive;
    if (d.status !== undefined) {
      if (d.status !== RestaurantStatus.ACTIVE && d.status !== RestaurantStatus.INACTIVE) {
        return { ok: false, message: "You can only set status to Active or Inactive." };
      }
      visibilityPatch.status = d.status;
    }
  }

  await prisma.restaurant.update({
    where: { id: d.restaurantId },
    data: {
      description: d.description.trim(),
      openingHoursSummary: d.openingHoursSummary.trim(),
      deliveryFee,
      minimumOrder,
      freeDelivery: d.freeDelivery,
      promoLabel: d.promoLabel.trim() || null,
      promoHeadline: d.promoHeadline.trim() || null,
      ...visibilityPatch,
    },
  });

  await revalidateRestaurantPaths(d.restaurantId);
  return { ok: true };
}
