import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { Package } from "lucide-react";

import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { authOptions } from "@/lib/auth/options";
import { listRecentOrdersForUser } from "@/lib/data/orders";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { formatCustomerOrderStatus } from "@/lib/order/customer-order-labels";
import { isActiveOrderStatus } from "@/lib/order/order-status-rank";
import { restaurantStatusBadgeClass } from "@/lib/order/restaurant-order-labels";
import { PAYMENT_STATUS_LABEL, paymentStatusBadgeClass } from "@/lib/payment/labels";
import { cn } from "@/lib/utils";
import { PaymentMethod, PaymentStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Orders",
  description: "Your order history.",
};

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(`${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.orders)}`);
  }

  const orders = await listRecentOrdersForUser(session.user.id);
  const hasActiveOrder = orders.some((o) => isActiveOrderStatus(o.status));

  return (
    <div className="container max-w-screen-lg px-4 py-10 md:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Your orders</h1>
      <p className="mt-1 max-w-xl text-muted-foreground">
        Track deliveries in real time. Active orders refresh automatically on this page.
      </p>
      <ActiveOrderPoller enabled={hasActiveOrder} className="mt-3 text-xs" />

      {!orders.length ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <Package className="h-7 w-7 text-muted-foreground" aria-hidden />
          </div>
          <p className="mt-6 font-medium">No orders yet</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            When you check out, your receipts and tracking links appear here.
          </p>
          <Link
            href={ROUTES.restaurants}
            className="mt-6 inline-flex text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Browse restaurants
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`${ROUTES.orders}/${o.id}`}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md",
                  isActiveOrderStatus(o.status) &&
                    "border-l-4 border-l-primary border-primary/25 bg-primary/[0.03]"
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{o.restaurant.name}</p>
                    {isActiveOrderStatus(o.status) ? (
                      <Badge variant="outline" className="border-primary/40 bg-primary/10 text-xs text-primary">
                        Active
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-sm text-muted-foreground">{o.createdAt.toLocaleString()}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="outline" className={restaurantStatusBadgeClass(o.status)}>
                      {formatCustomerOrderStatus(o.status, o.fulfillmentType)}
                    </Badge>
                    {o.payment ? (
                      <Badge variant="outline" className={paymentStatusBadgeClass(o.payment.status)}>
                        {o.payment.method === PaymentMethod.CASH_ON_DELIVERY
                          ? "Cash on delivery"
                          : o.payment.status === PaymentStatus.SUCCEEDED
                            ? "Paid"
                            : PAYMENT_STATUS_LABEL[o.payment.status]}
                      </Badge>
                    ) : null}
                  </div>
                </div>
                <p className="text-lg font-semibold tabular-nums">{formatUsd(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
