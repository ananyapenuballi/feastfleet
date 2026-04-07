import { prisma } from "@/lib/prisma";

export async function getRestaurantMenuForStaff(restaurantId: string) {
  return prisma.category.findMany({
    where: { restaurantId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      menuItems: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
    },
  });
}

const partnerSettingsSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  openingHoursSummary: true,
  deliveryFee: true,
  minimumOrder: true,
  freeDelivery: true,
  promoLabel: true,
  promoHeadline: true,
  isActive: true,
  status: true,
} as const;

export type RestaurantPartnerSettings = NonNullable<
  Awaited<ReturnType<typeof getRestaurantForPartnerSettings>>
>;

export async function getRestaurantForPartnerSettings(restaurantId: string) {
  return prisma.restaurant.findUnique({
    where: { id: restaurantId },
    select: partnerSettingsSelect,
  });
}
