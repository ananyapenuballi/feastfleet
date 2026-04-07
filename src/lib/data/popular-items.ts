import "server-only";

import { Prisma, RestaurantStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

const baseRestaurantWhere: Prisma.RestaurantWhereInput = {
  isActive: true,
  status: RestaurantStatus.ACTIVE,
};

export type PopularMenuItemCard = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  imageFallbackUrl: string | null;
  price: Prisma.Decimal;
  isBestseller: boolean;
  restaurant: { name: string; slug: string; rating: Prisma.Decimal; reviewCount: number };
};

/**
 * Simple discovery: bestsellers from highly-rated active restaurants (not ML).
 */
export async function getPopularMenuItemsForHome(limit = 12): Promise<PopularMenuItemCard[]> {
  return prisma.menuItem.findMany({
    where: {
      isAvailable: true,
      isBestseller: true,
      restaurant: baseRestaurantWhere,
    },
    select: {
      id: true,
      slug: true,
      name: true,
      imageUrl: true,
      imageFallbackUrl: true,
      price: true,
      isBestseller: true,
      restaurant: {
        select: { name: true, slug: true, rating: true, reviewCount: true },
      },
    },
    orderBy: [{ restaurant: { rating: "desc" } }, { restaurant: { reviewCount: "desc" } }],
    take: limit,
  });
}

const promoListSelect = {
  id: true,
  slug: true,
  name: true,
  city: true,
  cuisine: true,
  promoLabel: true,
  promoHeadline: true,
  freeDelivery: true,
  featured: true,
  bannerImageUrl: true,
  imageFallbackUrl: true,
  rating: true,
} satisfies Prisma.RestaurantSelect;

export type RestaurantPromoListRow = Prisma.RestaurantGetPayload<{ select: typeof promoListSelect }>;

export async function listRestaurantsWithPromos(limit = 12): Promise<RestaurantPromoListRow[]> {
  return prisma.restaurant.findMany({
    where: {
      ...baseRestaurantWhere,
      OR: [{ promoLabel: { not: null } }, { promoHeadline: { not: null } }, { freeDelivery: true }],
    },
    select: promoListSelect,
    orderBy: [{ featured: "desc" }, { freeDelivery: "desc" }, { rating: "desc" }],
    take: limit,
  });
}
