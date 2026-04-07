import { StaffRole } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type StaffRestaurantOverview = {
  id: string;
  name: string;
  slug: string;
  staffRole: string;
};

/**
 * Restaurants the user may operate as staff (active membership only).
 * Reuse for future OWNER / MANAGER / STAFF permission checks.
 */
export async function listStaffRestaurantsForUser(userId: string): Promise<StaffRestaurantOverview[]> {
  const rows = await prisma.restaurantStaff.findMany({
    where: { userId, isActive: true },
    select: {
      role: true,
      restaurant: {
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { restaurant: { name: "asc" } },
  });

  return rows.map((r) => ({
    id: r.restaurant.id,
    name: r.restaurant.name,
    slug: r.restaurant.slug,
    staffRole: r.role,
  }));
}

export async function getStaffRestaurantIds(userId: string): Promise<string[]> {
  const rows = await prisma.restaurantStaff.findMany({
    where: { userId, isActive: true },
    select: { restaurantId: true },
  });
  return rows.map((r) => r.restaurantId);
}

export async function userHasStaffAccessToRestaurant(
  userId: string,
  restaurantId: string
): Promise<boolean> {
  const row = await prisma.restaurantStaff.findFirst({
    where: { userId, restaurantId, isActive: true },
    select: { id: true },
  });
  return Boolean(row);
}

export async function getStaffRoleForRestaurant(
  userId: string,
  restaurantId: string
): Promise<StaffRole | null> {
  const row = await prisma.restaurantStaff.findFirst({
    where: { userId, restaurantId, isActive: true },
    select: { role: true },
  });
  return row?.role ?? null;
}

export function staffCanEditRestaurantVisibility(role: StaffRole): boolean {
  return role === StaffRole.OWNER || role === StaffRole.MANAGER;
}
