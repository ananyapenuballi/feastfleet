import type { ReactNode } from "react";
import { UserRole } from "@prisma/client";

import { RestaurantStaffShell } from "@/components/restaurant/restaurant-staff-shell";
import { requireRole } from "@/lib/auth/session";
import { listStaffRestaurantsForUser } from "@/lib/data/restaurant-staff";

export default async function RestaurantSectionLayout({ children }: { children: ReactNode }) {
  const session = await requireRole(UserRole.RESTAURANT_STAFF);
  const restaurants = await listStaffRestaurantsForUser(session.user.id);

  return <RestaurantStaffShell restaurants={restaurants}>{children}</RestaurantStaffShell>;
}
