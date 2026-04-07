import "server-only";

import { prisma } from "@/lib/prisma";

import { listCardSelect, type RestaurantListCard } from "@/lib/data/restaurants";

export async function getFavoriteRestaurantIdsForUser(userId: string): Promise<Set<string>> {
  const rows = await prisma.favorite.findMany({
    where: { userId },
    select: { restaurantId: true },
  });
  return new Set(rows.map((r) => r.restaurantId));
}

export async function isRestaurantFavorited(userId: string, restaurantId: string): Promise<boolean> {
  const row = await prisma.favorite.findUnique({
    where: { userId_restaurantId: { userId, restaurantId } },
    select: { id: true },
  });
  return Boolean(row);
}

export async function listFavoriteRestaurantsForUser(userId: string, take = 30): Promise<RestaurantListCard[]> {
  const favs = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
    select: { restaurant: { select: listCardSelect } },
  });
  return favs.map((f) => f.restaurant);
}
