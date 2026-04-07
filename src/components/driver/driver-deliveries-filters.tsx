import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type DriverDeliveryTab = "pool" | "active" | "completed";

const TABS: { key: DriverDeliveryTab; label: string }[] = [
  { key: "pool", label: "Open pool" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed today" },
];

type Props = {
  active: DriverDeliveryTab;
};

export function DriverDeliveriesFilters({ active }: Props) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Delivery views">
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        const href =
          tab.key === "pool"
            ? ROUTES.driverDeliveries
            : `${ROUTES.driverDeliveries}?tab=${tab.key}`;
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
