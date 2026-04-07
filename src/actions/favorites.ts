"use server";

import "server-only";

import { revalidatePath } from "next/cache";

import { requireCustomerInAction } from "@/lib/auth/require-customer";
import { prisma } from "@/lib/prisma";

export type FavoriteActionResult = { ok: true; favorited: boolean } | { ok: false; message: string };

export async function toggleFavoriteRestaurantAction(restaurantId: string): Promise<FavoriteActionResult> {
  const auth = await requireCustomerInAction();
  if (!auth.ok) return { ok: false, message: auth.message };

  const restaurant = await prisma.restaurant.findFirst({
    where: { id: restaurantId, isActive: true },
    select: { id: true, slug: true },
  });
  if (!restaurant) return { ok: false, message: "Restaurant not found." };

  const existing = await prisma.favorite.findUnique({
    where: { userId_restaurantId: { userId: auth.userId, restaurantId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    revalidatePath("/favorites");
    revalidatePath("/");
    revalidatePath("/restaurants");
    revalidatePath(`/restaurants/${restaurant.slug}`);
    revalidatePath("/offers");
    return { ok: true, favorited: false };
  }

  await prisma.favorite.create({
    data: { userId: auth.userId, restaurantId },
  });
  revalidatePath("/favorites");
  revalidatePath("/");
  revalidatePath("/restaurants");
  revalidatePath(`/restaurants/${restaurant.slug}`);
  revalidatePath("/offers");
  return { ok: true, favorited: true };
}
