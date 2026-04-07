import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
};

const nav = [
  { href: ROUTES.driverDashboard, label: "Dashboard" },
  { href: ROUTES.driverDeliveries, label: "Deliveries" },
] as const;

export function DriverShell({ children }: Props) {
  return (
    <div className="border-b bg-muted/40">
      <div className="container max-w-screen-2xl px-4 py-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Driver
            </p>
            <h1 className="text-lg font-bold tracking-tight">Delivery runs</h1>
            <p className="mt-1 text-sm text-muted-foreground">Claim, pick up, and complete delivery orders.</p>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Driver portal">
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
