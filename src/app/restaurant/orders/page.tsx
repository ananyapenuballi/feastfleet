import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { RestaurantOrdersFilters } from "@/components/restaurant/restaurant-orders-filters";
import { Badge } from "@/components/ui/badge";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import {
  listOrdersForRestaurantStaff,
  type RestaurantOrderListFilter,
} from "@/lib/data/restaurant-orders";
import { getStaffRestaurantIds } from "@/lib/data/restaurant-staff";
import { formatUsd } from "@/lib/format";
import {
  RESTAURANT_STATUS_LABEL,
  restaurantStatusBadgeClass,
} from "@/lib/order/restaurant-order-labels";
import { FulfillmentType, OrderStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Restaurant orders",
  description: "Incoming and in-progress orders for your restaurant.",
};

function parseTab(tab: string | undefined): RestaurantOrderListFilter {
  if (tab === "new" || tab === "active" || tab === "history") return tab;
  return "all";
}

export default async function RestaurantOrdersPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const restaurantIds = await getStaffRestaurantIds(session.user.id);
  const filter = parseTab(searchParams.tab);
  const orders = await listOrdersForRestaurantStaff(restaurantIds, filter);
  const showRestaurant = restaurantIds.length > 1;
  const pollList = filter === "new" || filter === "active";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Orders</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New orders start as <span className="font-medium text-foreground">Placed</span> until you accept
            or reject them.
          </p>
          <ActiveOrderPoller enabled={pollList && restaurantIds.length > 0} className="mt-2 text-xs" />
        </div>
        <RestaurantOrdersFilters active={filter} />
      </div>

      {restaurantIds.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Your account is not linked to a restaurant yet. You cannot view orders until staff access is
            assigned.
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <p className="text-lg font-semibold">Nothing to show in this filter</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Switch to <span className="font-medium text-foreground">All</span> or{" "}
            <span className="font-medium text-foreground">New</span> to catch incoming tickets, or check back when
            guests order.
          </p>
          <Link
            href={ROUTES.restaurantDashboard}
            className="mt-6 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Restaurant dashboard
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`${ROUTES.restaurantOrders}/${order.id}`}
                className="block rounded-xl border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        {order.id.slice(0, 8)}…
                      </span>
                      <Badge
                        variant="outline"
                        className={restaurantStatusBadgeClass(order.status)}
                      >
                        {RESTAURANT_STATUS_LABEL[order.status]}
                      </Badge>
                      <Badge variant="secondary">
                        {order.fulfillmentType === FulfillmentType.DELIVERY ? "Delivery" : "Pickup"}
                      </Badge>
                      {showRestaurant ? (
                        <span className="text-xs text-muted-foreground">{order.restaurant.name}</span>
                      ) : null}
                    </div>
                    <p className="text-sm font-medium">{order.user.name}</p>
                    <p className="text-xs text-muted-foreground">{order.user.email}</p>
                    {order.status === OrderStatus.CANCELLED && order.statusNote ? (
                      <p className="text-xs text-destructive">Note: {order.statusNote}</p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold tabular-nums">{formatUsd(order.total)}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.createdAt.toLocaleString()}
                    </p>
                    <p className="mt-2 text-sm font-medium text-primary">View details →</p>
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
