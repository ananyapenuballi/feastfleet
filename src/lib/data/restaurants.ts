import { Prisma, RestaurantStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export const RESTAURANT_SORT = {
  recommended: "recommended",
  rating: "rating",
  delivery: "delivery",
  fee: "fee",
} as const;

export type RestaurantSortKey = (typeof RESTAURANT_SORT)[keyof typeof RESTAURANT_SORT];

export const listCardSelect = {
  id: true,
  slug: true,
  name: true,
  cuisine: true,
  rating: true,
  reviewCount: true,
  deliveryTimeMin: true,
  deliveryTimeMax: true,
  deliveryFee: true,
  minimumOrder: true,
  bannerImageUrl: true,
  logoImageUrl: true,
  imageFallbackUrl: true,
  featured: true,
  freeDelivery: true,
  promoLabel: true,
  promoHeadline: true,
  city: true,
} satisfies Prisma.RestaurantSelect;

export type RestaurantListCard = Prisma.RestaurantGetPayload<{ select: typeof listCardSelect }>;

const baseDiscoveryWhere: Prisma.RestaurantWhereInput = {
  isActive: true,
  status: RestaurantStatus.ACTIVE,
};

function buildSearchWhere(q: string | undefined): Prisma.RestaurantWhereInput {
  const term = q?.trim();
  if (!term) return {};
  return {
    OR: [
      { name: { contains: term, mode: "insensitive" } },
      { cuisine: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ],
  };
}

function orderByForSort(sort: RestaurantSortKey): Prisma.RestaurantOrderByWithRelationInput[] {
  switch (sort) {
    case RESTAURANT_SORT.rating:
      return [{ rating: "desc" }, { reviewCount: "desc" }];
    case RESTAURANT_SORT.delivery:
      return [{ deliveryTimeMin: "asc" }, { deliveryTimeMax: "asc" }];
    case RESTAURANT_SORT.fee:
      return [{ deliveryFee: "asc" }, { rating: "desc" }];
    case RESTAURANT_SORT.recommended:
    default:
      return [{ featured: "desc" }, { rating: "desc" }, { reviewCount: "desc" }];
  }
}

export type ListRestaurantsParams = {
  q?: string;
  cuisine?: string;
  sort?: string;
};

export async function listRestaurantsForDiscovery(params: ListRestaurantsParams): Promise<RestaurantListCard[]> {
  const sortKey = (Object.values(RESTAURANT_SORT) as string[]).includes(params.sort ?? "")
    ? (params.sort as RestaurantSortKey)
    : RESTAURANT_SORT.recommended;

  const cuisineFilter = params.cuisine?.trim() ? { cuisine: params.cuisine.trim() } : {};

  return prisma.restaurant.findMany({
    where: {
      ...baseDiscoveryWhere,
      ...cuisineFilter,
      ...buildSearchWhere(params.q),
    },
    select: listCardSelect,
    orderBy: orderByForSort(sortKey),
  });
}

export async function getFeaturedRestaurants(limit = 6): Promise<RestaurantListCard[]> {
  return prisma.restaurant.findMany({
    where: { ...baseDiscoveryWhere, featured: true },
    select: listCardSelect,
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
    take: limit,
  });
}

export async function getTopRatedRestaurants(limit = 8): Promise<RestaurantListCard[]> {
  return prisma.restaurant.findMany({
    where: baseDiscoveryWhere,
    select: listCardSelect,
    orderBy: [{ rating: "desc" }, { reviewCount: "desc" }],
    take: limit,
  });
}

export async function getDistinctCuisines(): Promise<string[]> {
  const rows = await prisma.restaurant.groupBy({
    by: ["cuisine"],
    where: baseDiscoveryWhere,
    orderBy: { cuisine: "asc" },
  });
  return rows.map((r) => r.cuisine);
}

export async function getRestaurantBySlug(slug: string) {
  return prisma.restaurant.findFirst({
    where: {
      slug,
      isActive: true,
      status: RestaurantStatus.ACTIVE,
    },
    include: {
      categories: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        include: {
          menuItems: {
            where: { isAvailable: true },
            orderBy: { sortOrder: "asc" },
            include: {
              optionGroups: {
                orderBy: { sortOrder: "asc" },
                include: {
                  options: { where: { isAvailable: true }, orderBy: { sortOrder: "asc" } },
                },
              },
            },
          },
        },
      },
    },
  });
}

export function parseSortParam(value: string | undefined): RestaurantSortKey {
  if (value && (Object.values(RESTAURANT_SORT) as string[]).includes(value)) {
    return value as RestaurantSortKey;
  }
  return RESTAURANT_SORT.recommended;
}
