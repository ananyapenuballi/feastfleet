import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { endOfLocalDay, parseDayParam } from "@/lib/admin/query-dates";
import { ROUTES } from "@/lib/constants";
import { listAdminOrders, listRestaurantsForAdminFilter } from "@/lib/data/admin";
import { formatCustomerOrderStatus } from "@/lib/order/customer-order-labels";
import { ADMIN_ORDER_STATUS_LABEL } from "@/lib/order/admin-order-labels";
import { formatUsd } from "@/lib/format";
import { FulfillmentType, OrderStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Admin — Orders",
  description: "Platform-wide orders.",
};

const STATUS_TABS: (OrderStatus | "all")[] = [
  "all",
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.PICKED_UP,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];

function parseStatus(raw: string | undefined): OrderStatus | undefined {
  if (!raw || raw === "all") return undefined;
  return Object.values(OrderStatus).includes(raw as OrderStatus) ? (raw as OrderStatus) : undefined;
}

function parseFulfillment(raw: string | undefined): FulfillmentType | undefined {
  if (!raw || raw === "all") return undefined;
  return Object.values(FulfillmentType).includes(raw as FulfillmentType)
    ? (raw as FulfillmentType)
    : undefined;
}

function parseCuid(raw: string | undefined): string | undefined {
  if (!raw || raw === "all") return undefined;
  return z.string().cuid().safeParse(raw).success ? raw : undefined;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: {
    status?: string;
    fulfillment?: string;
    restaurantId?: string;
    from?: string;
    to?: string;
  };
}) {
  const status = parseStatus(searchParams.status);
  const fulfillment = parseFulfillment(searchParams.fulfillment);
  const restaurantId = parseCuid(searchParams.restaurantId);

  const fromD = parseDayParam(searchParams.from);
  let toD = parseDayParam(searchParams.to);
  if (toD) toD = endOfLocalDay(toD);

  const [orders, restaurantOptions] = await Promise.all([
    listAdminOrders({
      status,
      fulfillment,
      restaurantId,
      from: fromD,
      to: toD,
    }),
    listRestaurantsForAdminFilter(),
  ]);

  const buildTabHref = (s: OrderStatus | "all") => {
    const p = new URLSearchParams();
    if (s !== "all") p.set("status", s);
    if (fulfillment) p.set("fulfillment", fulfillment);
    if (restaurantId) p.set("restaurantId", restaurantId);
    if (searchParams.from) p.set("from", searchParams.from);
    if (searchParams.to) p.set("to", searchParams.to);
    const str = p.toString();
    return str ? `${ROUTES.adminOrders}?${str}` : ROUTES.adminOrders;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Read-only inspection with filters. Newest first (up to 100 rows).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((s) => (
          <Button
            key={s}
            variant={status === (s === "all" ? undefined : s) ? "default" : "outline"}
            size="sm"
            asChild
          >
            <Link href={buildTabHref(s)}>
              {s === "all" ? "All statuses" : ADMIN_ORDER_STATUS_LABEL[s]}
            </Link>
          </Button>
        ))}
      </div>

      <form method="get" className="space-y-4 rounded-xl border bg-card p-4 shadow-sm">
        <input type="hidden" name="status" value={searchParams.status ?? "all"} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="fulfillment">
              Fulfillment
            </label>
            <select
              id="fulfillment"
              name="fulfillment"
              defaultValue={fulfillment ?? "all"}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All</option>
              <option value={FulfillmentType.DELIVERY}>Delivery</option>
              <option value={FulfillmentType.PICKUP}>Pickup</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="restaurantId">
              Restaurant
            </label>
            <select
              id="restaurantId"
              name="restaurantId"
              defaultValue={restaurantId ?? "all"}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="all">All restaurants</option>
              {restaurantOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="from">
              From
            </label>
            <input
              id="from"
              name="from"
              type="date"
              defaultValue={searchParams.from ?? ""}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium" htmlFor="to">
              To
            </label>
            <input
              id="to"
              name="to"
              type="date"
              defaultValue={searchParams.to ?? ""}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            />
          </div>
        </div>
        <Button type="submit">Apply filters</Button>
      </form>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center text-sm text-muted-foreground">
          No orders match these filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Restaurant</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`${ROUTES.adminOrders}/${o.id}`}
                      className="font-mono text-xs text-primary underline-offset-4 hover:underline"
                    >
                      {o.id.slice(0, 10)}…
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{o.user.name}</p>
                    <p className="text-xs text-muted-foreground">{o.user.email}</p>
                  </td>
                  <td className="px-4 py-3">{o.restaurant.name}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">
                      {o.fulfillmentType === FulfillmentType.DELIVERY ? "Delivery" : "Pickup"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">{formatCustomerOrderStatus(o.status, o.fulfillmentType)}</Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{formatUsd(o.total)}</td>
                  <td className="px-4 py-3 text-muted-foreground">{o.createdAt.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
