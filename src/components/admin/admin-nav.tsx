"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: ROUTES.admin, label: "Overview", match: (p: string) => p === ROUTES.admin },
  { href: ROUTES.adminUsers, label: "Users", match: (p: string) => p.startsWith(ROUTES.adminUsers) },
  {
    href: ROUTES.adminRestaurants,
    label: "Restaurants",
    match: (p: string) => p.startsWith(ROUTES.adminRestaurants),
  },
  { href: ROUTES.adminDrivers, label: "Drivers", match: (p: string) => p.startsWith(ROUTES.adminDrivers) },
  { href: ROUTES.adminOrders, label: "Orders", match: (p: string) => p.startsWith(ROUTES.adminOrders) },
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-row gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible" aria-label="Admin">
      {LINKS.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
