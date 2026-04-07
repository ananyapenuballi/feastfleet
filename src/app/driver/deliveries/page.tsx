import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { DriverDeliveriesFilters, type DriverDeliveryTab } from "@/components/driver/driver-deliveries-filters";
import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { Badge } from "@/components/ui/badge";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import {
  listActiveAssignmentsForDriver,
  listCompletedAssignmentsToday,
  listUnassignedPoolOrders,
} from "@/lib/data/driver-deliveries";
import { getDriverProfile } from "@/lib/data/driver-profile";
import { formatUsd } from "@/lib/format";
import {
  DRIVER_ORDER_STATUS_LABEL,
  driverStatusBadgeClass,
} from "@/lib/order/driver-order-labels";

export const metadata: Metadata = {
  title: "Deliveries",
  description: "Claim and manage delivery runs.",
};

function parseTab(raw: string | undefined): DriverDeliveryTab {
  if (raw === "active" || raw === "completed") return raw;
  return "pool";
}

export default async function DriverDeliveriesPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const tab = parseTab(searchParams.tab);
  const profile = await getDriverProfile(session.user.id);
  const isOnline = profile?.isAvailable ?? false;

  const orders =
    tab === "active"
      ? await listActiveAssignmentsForDriver(session.user.id)
      : tab === "completed"
        ? await listCompletedAssignmentsToday(session.user.id)
        : isOnline
          ? await listUnassignedPoolOrders()
          : [];

  const pollDeliveries = (tab === "pool" && isOnline) || tab === "active";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Deliveries</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Only <span className="font-medium text-foreground">delivery</span> orders appear here. Pickup
            stays between the guest and the restaurant.
          </p>
          <ActiveOrderPoller enabled={pollDeliveries} className="mt-2 text-xs" />
        </div>
        <DriverDeliveriesFilters active={tab} />
      </div>

      {tab === "pool" && !isOnline ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-950 dark:text-amber-100">
          Go <span className="font-medium">online</span> on the dashboard to browse unassigned runs.
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <p className="text-lg font-semibold">
            {tab === "pool"
              ? "Pool is empty"
              : tab === "active"
                ? "No active runs"
                : "No completed runs today"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {tab === "pool"
              ? "Delivery orders appear when kitchens mark them ready and a courier is still needed."
              : tab === "active"
                ? "Grab the next job from the pool while you are online — it will show up here."
                : "Completed drops stay listed until midnight for a quick daily recap."}
          </p>
          <Link
            href={ROUTES.driverDashboard}
            className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to driver home
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`${ROUTES.driverDeliveries}/${order.id}`}
                className="block rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        {order.id.slice(0, 8)}…
                      </span>
                      <Badge variant="outline" className={driverStatusBadgeClass(order.status)}>
                        {DRIVER_ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                      {tab === "pool" ? (
                        <Badge variant="secondary">Open</Badge>
                      ) : tab === "active" ? (
                        <Badge variant="secondary">Yours</Badge>
                      ) : null}
                    </div>
                    <p className="text-sm font-medium">{order.restaurant.name}</p>
                    <p className="text-xs text-muted-foreground">{order.restaurant.addressText}</p>
                    <p className="text-sm text-muted-foreground">
                      Drop-off:{" "}
                      {order.address
                        ? `${order.address.city}, ${order.address.addressLine1}`
                        : "—"}
                    </p>
                    <p className="text-sm font-medium">{order.user.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold tabular-nums">{formatUsd(order.total)}</p>
                    <p className="text-xs text-muted-foreground">{order.createdAt.toLocaleString()}</p>
                    <p className="mt-2 text-sm font-medium text-primary">Details →</p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
