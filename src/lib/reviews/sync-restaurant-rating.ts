import "server-only";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function syncRestaurantRatingFromReviews(restaurantId: string): Promise<void> {
  const agg = await prisma.review.aggregate({
    where: { restaurantId },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const avgNum = agg._avg.rating ?? 0;
  const clamped = Math.min(5, Math.max(0, Number(avgNum.toFixed(2))));
  await prisma.restaurant.update({
    where: { id: restaurantId },
    data: {
      rating: new Prisma.Decimal(clamped),
      reviewCount: agg._count._all,
    },
  });
}
