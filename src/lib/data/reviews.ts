import "server-only";

import { prisma } from "@/lib/prisma";

export type RestaurantReviewRow = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  user: { name: string };
};

export async function listReviewsForRestaurant(
  restaurantId: string,
  take = 50
): Promise<RestaurantReviewRow[]> {
  return prisma.review.findMany({
    where: { restaurantId },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      rating: true,
      comment: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
}
