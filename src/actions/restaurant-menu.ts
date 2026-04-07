"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { Prisma, UserRole } from "@prisma/client";
import { z } from "zod";

import { getUserIdInAction } from "@/lib/auth/action-user";
import { userHasStaffAccessToRestaurant } from "@/lib/data/restaurant-staff";
import { prisma } from "@/lib/prisma";
import { slugifyBase } from "@/lib/slug";

type ActionResult = { ok: true } | { ok: false; message: string };

async function revalidateAfterMenuChange(restaurantId: string) {
  const r = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: { slug: true },
  });
  revalidatePath("/restaurant/menu");
  revalidatePath("/restaurant/settings");
  if (r?.slug) {
    revalidatePath(`/restaurants/${r.slug}`);
  }
  revalidatePath("/restaurants");
  revalidatePath("/cart");
  revalidatePath("/checkout");
}

async function assertStaffRestaurant(userId: string, restaurantId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (user?.role !== UserRole.RESTAURANT_STAFF) return false;
  return userHasStaffAccessToRestaurant(userId, restaurantId);
}

async function uniqueCategorySlug(restaurantId: string, base: string): Promise<string> {
  let slug = base;
  let n = 0;
  for (;;) {
    const clash = await prisma.category.findFirst({
      where: { restaurantId, slug },
      select: { id: true },
    });
    if (!clash) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

async function uniqueMenuItemSlug(restaurantId: string, base: string): Promise<string> {
  let slug = base;
  let n = 0;
  for (;;) {
    const clash = await prisma.menuItem.findFirst({
      where: { restaurantId, slug },
      select: { id: true },
    });
    if (!clash) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

const restaurantIdSchema = z.string().cuid();

export async function createMenuCategoryAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(500).optional().nullable(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid category data." };

  const { restaurantId, name, description } = parsed.data;
  if (!(await assertStaffRestaurant(userId, restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const base = slugifyBase(name);
  const slug = await uniqueCategorySlug(restaurantId, base);
  const maxRow = await prisma.category.aggregate({
    where: { restaurantId },
    _max: { sortOrder: true },
  });
  const sortOrder = (maxRow._max.sortOrder ?? 0) + 1;

  await prisma.category.create({
    data: {
      restaurantId,
      name: name.trim(),
      slug,
      description: description?.trim() ? description.trim() : null,
      sortOrder,
      isActive: true,
    },
  });

  await revalidateAfterMenuChange(restaurantId);
  return { ok: true };
}

export async function updateMenuCategoryAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    categoryId: z.string().cuid(),
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(500).optional().nullable(),
    isActive: z.boolean(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid category data." };

  const { restaurantId, categoryId, name, description, isActive } = parsed.data;
  if (!(await assertStaffRestaurant(userId, restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const cat = await prisma.category.findFirst({
    where: { id: categoryId, restaurantId },
    select: { id: true, slug: true },
  });
  if (!cat) return { ok: false, message: "Category not found." };

  const desiredBase = slugifyBase(name);
  let slug = cat.slug;
  if (desiredBase !== cat.slug) {
    const taken = await prisma.category.findFirst({
      where: { restaurantId, slug: desiredBase, NOT: { id: categoryId } },
      select: { id: true },
    });
    slug = taken ? await uniqueCategorySlug(restaurantId, desiredBase) : desiredBase;
  }

  await prisma.category.update({
    where: { id: categoryId },
    data: {
      name: name.trim(),
      slug,
      description: description?.trim() ? description.trim() : null,
      isActive,
    },
  });

  await revalidateAfterMenuChange(restaurantId);
  return { ok: true };
}

export async function moveMenuCategoryAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    categoryId: z.string().cuid(),
    direction: z.enum(["up", "down"]),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { restaurantId, categoryId, direction } = parsed.data;
  if (!(await assertStaffRestaurant(userId, restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const list = await prisma.category.findMany({
    where: { restaurantId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, sortOrder: true },
  });
  const idx = list.findIndex((c) => c.id === categoryId);
  if (idx < 0) return { ok: false, message: "Category not found." };
  const swapWith = direction === "up" ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= list.length) return { ok: true };

  const a = list[idx];
  const b = list[swapWith];
  await prisma.$transaction([
    prisma.category.update({ where: { id: a.id }, data: { sortOrder: b.sortOrder } }),
    prisma.category.update({ where: { id: b.id }, data: { sortOrder: a.sortOrder } }),
  ]);

  await revalidateAfterMenuChange(restaurantId);
  return { ok: true };
}

export async function createMenuItemAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    categoryId: z.string().cuid(),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(2000),
    price: z.string().trim().min(1).max(20),
    imageUrl: z.string().trim().url().max(2000),
    imageFallbackUrl: z.string().trim().url().max(2000).optional().nullable().or(z.literal("")),
    isVegetarian: z.boolean().optional(),
    isBestseller: z.boolean().optional(),
    isNew: z.boolean().optional(),
    isAvailable: z.boolean().optional(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check item fields and image URL." };

  const d = parsed.data;
  if (!(await assertStaffRestaurant(userId, d.restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const cat = await prisma.category.findFirst({
    where: { id: d.categoryId, restaurantId: d.restaurantId },
    select: { id: true },
  });
  if (!cat) return { ok: false, message: "Invalid category." };

  let priceDec: Prisma.Decimal;
  try {
    priceDec = new Prisma.Decimal(d.price);
  } catch {
    return { ok: false, message: "Invalid price." };
  }
  if (priceDec.lt(0) || priceDec.gt(new Prisma.Decimal("99999.99"))) {
    return { ok: false, message: "Price out of range." };
  }

  const slug = await uniqueMenuItemSlug(d.restaurantId, slugifyBase(d.name));
  const maxRow = await prisma.menuItem.aggregate({
    where: { categoryId: d.categoryId },
    _max: { sortOrder: true },
  });
  const sortOrder = (maxRow._max.sortOrder ?? 0) + 1;

  const fallback =
    d.imageFallbackUrl && d.imageFallbackUrl.length > 0 ? d.imageFallbackUrl.trim() : null;

  await prisma.menuItem.create({
    data: {
      restaurantId: d.restaurantId,
      categoryId: d.categoryId,
      name: d.name.trim(),
      slug,
      description: d.description.trim(),
      price: priceDec,
      imageUrl: d.imageUrl.trim(),
      imageFallbackUrl: fallback,
      isVegetarian: d.isVegetarian ?? false,
      isBestseller: d.isBestseller ?? false,
      isNew: d.isNew ?? false,
      isAvailable: d.isAvailable ?? true,
      sortOrder,
    },
  });

  await revalidateAfterMenuChange(d.restaurantId);
  return { ok: true };
}

export async function updateMenuItemAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    menuItemId: z.string().cuid(),
    categoryId: z.string().cuid(),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(2000),
    price: z.string().trim().min(1).max(20),
    imageUrl: z.string().trim().url().max(2000),
    imageFallbackUrl: z.string().trim().url().max(2000).optional().nullable().or(z.literal("")),
    isVegetarian: z.boolean(),
    isBestseller: z.boolean(),
    isNew: z.boolean(),
    isAvailable: z.boolean(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check item fields and image URL." };

  const d = parsed.data;
  if (!(await assertStaffRestaurant(userId, d.restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const item = await prisma.menuItem.findFirst({
    where: { id: d.menuItemId, restaurantId: d.restaurantId },
    select: { id: true, slug: true },
  });
  if (!item) return { ok: false, message: "Item not found." };

  const cat = await prisma.category.findFirst({
    where: { id: d.categoryId, restaurantId: d.restaurantId },
    select: { id: true },
  });
  if (!cat) return { ok: false, message: "Invalid category." };

  let priceDec: Prisma.Decimal;
  try {
    priceDec = new Prisma.Decimal(d.price);
  } catch {
    return { ok: false, message: "Invalid price." };
  }
  if (priceDec.lt(0) || priceDec.gt(new Prisma.Decimal("99999.99"))) {
    return { ok: false, message: "Price out of range." };
  }

  const desiredBase = slugifyBase(d.name);
  let slug = item.slug;
  if (desiredBase !== item.slug) {
    const taken = await prisma.menuItem.findFirst({
      where: { restaurantId: d.restaurantId, slug: desiredBase, NOT: { id: d.menuItemId } },
      select: { id: true },
    });
    slug = taken ? await uniqueMenuItemSlug(d.restaurantId, desiredBase) : desiredBase;
  }

  const fallback =
    d.imageFallbackUrl && d.imageFallbackUrl.length > 0 ? d.imageFallbackUrl.trim() : null;

  await prisma.menuItem.update({
    where: { id: d.menuItemId },
    data: {
      categoryId: d.categoryId,
      name: d.name.trim(),
      slug,
      description: d.description.trim(),
      price: priceDec,
      imageUrl: d.imageUrl.trim(),
      imageFallbackUrl: fallback,
      isVegetarian: d.isVegetarian,
      isBestseller: d.isBestseller,
      isNew: d.isNew,
      isAvailable: d.isAvailable,
    },
  });

  await revalidateAfterMenuChange(d.restaurantId);
  return { ok: true };
}

export async function moveMenuItemAction(input: unknown): Promise<ActionResult> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    menuItemId: z.string().cuid(),
    direction: z.enum(["up", "down"]),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { restaurantId, menuItemId, direction } = parsed.data;
  if (!(await assertStaffRestaurant(userId, restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const item = await prisma.menuItem.findFirst({
    where: { id: menuItemId, restaurantId },
    select: { id: true, categoryId: true },
  });
  if (!item) return { ok: false, message: "Item not found." };

  const list = await prisma.menuItem.findMany({
    where: { restaurantId, categoryId: item.categoryId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, sortOrder: true },
  });
  const idx = list.findIndex((c) => c.id === menuItemId);
  if (idx < 0) return { ok: false, message: "Item not found." };
  const swapWith = direction === "up" ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= list.length) return { ok: true };

  const a = list[idx];
  const b = list[swapWith];
  await prisma.$transaction([
    prisma.menuItem.update({ where: { id: a.id }, data: { sortOrder: b.sortOrder } }),
    prisma.menuItem.update({ where: { id: b.id }, data: { sortOrder: a.sortOrder } }),
  ]);

  await revalidateAfterMenuChange(restaurantId);
  return { ok: true };
}

export async function toggleMenuItemFlagAction(
  input: unknown
): Promise<ActionResult & { value?: boolean }> {
  const userId = await getUserIdInAction();
  if (!userId) return { ok: false, message: "You must be signed in." };

  const schema = z.object({
    restaurantId: restaurantIdSchema,
    menuItemId: z.string().cuid(),
    field: z.enum(["isAvailable", "isBestseller", "isNew"]),
    value: z.boolean(),
  });
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  const { restaurantId, menuItemId, field, value } = parsed.data;
  if (!(await assertStaffRestaurant(userId, restaurantId))) {
    return { ok: false, message: "Not authorized for this restaurant." };
  }

  const item = await prisma.menuItem.findFirst({
    where: { id: menuItemId, restaurantId },
    select: { id: true },
  });
  if (!item) return { ok: false, message: "Item not found." };

  await prisma.menuItem.update({
    where: { id: menuItemId },
    data: { [field]: value },
  });

  await revalidateAfterMenuChange(restaurantId);
  return { ok: true, value };
}
