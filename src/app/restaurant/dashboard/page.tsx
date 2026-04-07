import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth/options";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { getRestaurantDashboardMetrics } from "@/lib/data/restaurant-orders";
import { getStaffRestaurantIds } from "@/lib/data/restaurant-staff";

export const metadata: Metadata = {
  title: "Restaurant dashboard",
  description: "Incoming orders and daily metrics for restaurant partners.",
};

export default async function RestaurantDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const restaurantIds = await getStaffRestaurantIds(session.user.id);
  const metrics = await getRestaurantDashboardMetrics(restaurantIds);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Today at a glance</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Metrics reset at midnight (server time). Revenue sums completed and in-progress totals and excludes
          cancelled orders.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Active orders</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{metrics.activeOrderCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">New through out-for-delivery</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Today&apos;s orders</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{metrics.todayOrderCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">Placed today (any status)</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Today&apos;s volume</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{formatUsd(metrics.todayRevenue)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Sum of order totals placed today (excl. cancelled)</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-xl border bg-muted/30 p-6">
          <div>
            <h3 className="font-semibold">Kitchen queue</h3>
            <p className="mt-1 text-sm text-muted-foreground">Accept, prep, and mark ready from one list.</p>
          </div>
          <Button className="mt-4 w-full sm:w-auto" asChild>
            <Link href={ROUTES.restaurantOrders}>Open orders</Link>
          </Button>
        </div>
        <div className="flex flex-col justify-between rounded-xl border bg-muted/30 p-6">
          <div>
            <h3 className="font-semibold">Menu & pricing</h3>
            <p className="mt-1 text-sm text-muted-foreground">Sections, dishes, availability, and badges.</p>
          </div>
          <Button className="mt-4 w-full sm:w-auto" variant="secondary" asChild>
            <Link href={ROUTES.restaurantMenu}>Manage menu</Link>
          </Button>
        </div>
        <div className="flex flex-col justify-between rounded-xl border bg-muted/30 p-6">
          <div>
            <h3 className="font-semibold">Storefront</h3>
            <p className="mt-1 text-sm text-muted-foreground">Copy, hours, delivery fee, and promos.</p>
          </div>
          <Button className="mt-4 w-full sm:w-auto" variant="secondary" asChild>
            <Link href={ROUTES.restaurantSettings}>Settings</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
