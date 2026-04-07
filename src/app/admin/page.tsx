import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { getAdminOverviewMetrics } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin overview",
  description: "Platform metrics and shortcuts.",
};

export default async function AdminOverviewPage() {
  const m = await getAdminOverviewMetrics();

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform overview</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Snapshot of accounts and order volume. Use the shortcuts below to drill into users, restaurants, drivers,
          or the full order log.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total users</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{m.totalUsers}</p>
          <Button className="mt-4" variant="outline" size="sm" asChild>
            <Link href={ROUTES.adminUsers}>Manage users</Link>
          </Button>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Restaurants</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{m.totalRestaurants}</p>
          <Button className="mt-4" variant="outline" size="sm" asChild>
            <Link href={ROUTES.adminRestaurants}>Manage restaurants</Link>
          </Button>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Drivers (accounts)</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{m.totalDrivers}</p>
          <Button className="mt-4" variant="outline" size="sm" asChild>
            <Link href={ROUTES.adminDrivers}>Manage drivers</Link>
          </Button>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Total orders</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{m.totalOrders}</p>
          <Button className="mt-4" variant="outline" size="sm" asChild>
            <Link href={ROUTES.adminOrders}>View orders</Link>
          </Button>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm sm:col-span-2 xl:col-span-1">
          <p className="text-sm font-medium text-muted-foreground">Active delivery runs</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{m.activeDeliveryOrders}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Delivery orders in Ready, Picked up, or Out for delivery.
          </p>
        </div>
      </div>
    </div>
  );
}
