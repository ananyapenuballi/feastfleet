import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { StaffRestaurantOverview } from "@/lib/data/restaurant-staff";

type Props = {
  restaurants: StaffRestaurantOverview[];
  children: React.ReactNode;
};

const nav = [
  { href: ROUTES.restaurantDashboard, label: "Dashboard" },
  { href: ROUTES.restaurantOrders, label: "Orders" },
  { href: ROUTES.restaurantMenu, label: "Menu" },
  { href: ROUTES.restaurantSettings, label: "Settings" },
] as const;

export function RestaurantStaffShell({ restaurants, children }: Props) {
  return (
    <div className="border-b bg-muted/40">
      <div className="container max-w-screen-2xl px-4 py-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Partner portal
            </p>
            <h1 className="text-lg font-bold tracking-tight">Restaurant operations</h1>
            {restaurants.length === 0 ? (
              <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">
                No restaurant is linked to your account yet. Contact support to assign staff access.
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                {restaurants.length === 1
                  ? restaurants[0].name
                  : `${restaurants.length} locations: ${restaurants.map((r) => r.name).join(", ")}`}
              </p>
            )}
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Restaurant portal">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center rounded-lg border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors",
                  "hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="container max-w-screen-2xl px-4 py-8 md:px-6">{children}</div>
    </div>
  );
}
