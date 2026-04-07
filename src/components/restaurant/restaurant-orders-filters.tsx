import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { RestaurantOrderListFilter } from "@/lib/data/restaurant-orders";

const TABS: { key: RestaurantOrderListFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "new", label: "New" },
  { key: "active", label: "Active" },
  { key: "history", label: "History" },
];

type Props = {
  active: RestaurantOrderListFilter;
};

export function RestaurantOrdersFilters({ active }: Props) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter orders">
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        const href =
          tab.key === "all"
            ? ROUTES.restaurantOrders
            : `${ROUTES.restaurantOrders}?tab=${tab.key}`;
        return (
          <Link
            key={tab.key}
            href={href}
            role="tab"
            aria-selected={isActive}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted/80 hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
