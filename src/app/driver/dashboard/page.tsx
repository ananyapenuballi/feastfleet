import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { DriverAvailabilityToggle } from "@/components/driver/driver-availability-toggle";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getDriverDashboardMetrics } from "@/lib/data/driver-deliveries";
import { ensureDriverProfile } from "@/lib/data/driver-profile";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Driver dashboard",
  description: "Availability and delivery summary for drivers.",
};

export default async function DriverDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  await ensureDriverProfile(session.user.id);
  const metrics = await getDriverDashboardMetrics(session.user.id);

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Driver home</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Go online to see unassigned delivery runs. You can carry one active delivery at a time.
        </p>
      </div>

      <section className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="font-semibold">Availability</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Offline drivers do not see the open pool. Active runs stay on your list when you go offline.
        </p>
        <div className="mt-4">
          <DriverAvailabilityToggle initialIsAvailable={metrics.isAvailable} />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Active deliveries</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{metrics.activeDeliveries}</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Completed today</p>
          <p className="mt-2 text-3xl font-bold tabular-nums">{metrics.completedToday}</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Status</p>
          <p className="mt-2 text-lg font-semibold">
            {metrics.isAvailable ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-semibold">Deliveries</h3>
          <p className="text-sm text-muted-foreground">Claim from the pool or continue an active run.</p>
        </div>
        <Button asChild>
          <Link href={ROUTES.driverDeliveries}>Open deliveries</Link>
        </Button>
      </div>
    </div>
  );
}
