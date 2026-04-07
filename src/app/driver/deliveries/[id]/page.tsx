import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";

import { DriverDeliveryActions } from "@/components/driver/driver-delivery-actions";
import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { OrderTrackingTimeline } from "@/components/orders/order-tracking-timeline";
import { DeliveryTrackingSection } from "@/components/tracking/delivery-tracking-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getDriverDeliveryDetail } from "@/lib/data/driver-deliveries";
import { formatUsd } from "@/lib/format";
import {
  DRIVER_ORDER_STATUS_LABEL,
  driverStatusBadgeClass,
} from "@/lib/order/driver-order-labels";
import { orderNeedsLiveRefresh, buildCustomerOrderTimeline } from "@/lib/order/order-timeline";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, paymentStatusBadgeClass } from "@/lib/payment/labels";
import { buildDeliveryTrackingSnapshot } from "@/lib/tracking/delivery-tracking-snapshot";
import type { SelectedOptionSnapshot } from "@/types/cart";

type PageProps = { params: { id: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return { title: `Delivery ${params.id.slice(0, 8)}…` };
}

function OptionsLine({ options }: { options: SelectedOptionSnapshot[] }) {
  if (!options.length) return null;
  return (
    <p className="text-xs text-muted-foreground">{options.map((o) => o.optionName).join(" · ")}</p>
  );
}

export default async function DriverDeliveryDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const result = await getDriverDeliveryDetail(params.id, session.user.id);
  if (!result) notFound();

  const { view, order } = result;
  const live = orderNeedsLiveRefresh(order.status);
  const timeline = buildCustomerOrderTimeline(order.status, order.fulfillmentType);
  const driverDeliverySnapshot = buildDeliveryTrackingSnapshot({
    fulfillmentType: order.fulfillmentType,
    status: order.status,
    hasDriverAssignment: Boolean(order.driverAssignment),
    restaurant: order.restaurant,
    address: order.address,
  });

  return (
    <div className="space-y-8">
      <ActiveOrderPoller enabled={live} className="text-xs" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Delivery run</p>
          <h2 className="mt-1 break-all font-mono text-sm font-semibold tracking-tight sm:text-base">
            {order.id}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="outline" className={driverStatusBadgeClass(order.status)}>
              {DRIVER_ORDER_STATUS_LABEL[order.status]}
            </Badge>
            {view === "pool" ? (
              <Badge variant="secondary">Open pool</Badge>
            ) : (
              <Badge variant="secondary">Assigned to you</Badge>
            )}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Ordered {order.createdAt.toLocaleString()}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={ROUTES.driverDeliveries}>All deliveries</Link>
        </Button>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold">Run progress</h3>
        <p className="mt-1 text-sm text-muted-foreground">Matches the customer&apos;s delivery timeline.</p>
        <div className="mt-4">
          <OrderTrackingTimeline steps={timeline} compact />
        </div>
      </section>

      {driverDeliverySnapshot ? (
        <DeliveryTrackingSection snapshot={driverDeliverySnapshot} variant="staff" />
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-6">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Pickup</h3>
            <p className="mt-2 text-sm font-medium">{order.restaurant.name}</p>
            <p className="text-sm text-muted-foreground">{order.restaurant.addressText}</p>
            <p className="text-sm text-muted-foreground">
              {[order.restaurant.city, order.restaurant.state].filter(Boolean).join(", ")}
            </p>
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Drop-off</h3>
            {order.address ? (
              <div className="mt-2 text-sm text-muted-foreground">
                {order.address.recipientName ? (
                  <p className="font-medium text-foreground">{order.address.recipientName}</p>
                ) : null}
                <p>
                  {order.address.addressLine1}
                  {order.address.addressLine2 ? <>, {order.address.addressLine2}</> : null}
                </p>
                <p>
                  {[order.address.city, order.address.state, order.address.postalCode]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {order.address.instructions ? (
                  <p className="mt-2">Note: {order.address.instructions}</p>
                ) : null}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No address on file.</p>
            )}
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Customer</h3>
            <p className="mt-2 text-sm font-medium">{order.user.name}</p>
            <p className="text-sm text-muted-foreground">{order.user.email}</p>
            {order.user.phone ? <p className="text-sm">{order.user.phone}</p> : null}
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Actions</h3>
            <div className="mt-4">
              <DriverDeliveryActions view={view} orderId={order.id} status={order.status} />
            </div>
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Items</h3>
            <ul className="mt-4 space-y-3">
              {order.items.map((row) => {
                const options = (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [];
                return (
                  <li key={row.id} className="border-b border-border/60 pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium">
                      {row.quantity}× {row.nameSnapshot}
                    </p>
                    <OptionsLine options={options} />
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Order total</h3>
            <p className="mt-2 text-2xl font-bold tabular-nums">{formatUsd(order.total)}</p>
            {order.payment ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="outline">{PAYMENT_METHOD_LABEL[order.payment.method]}</Badge>
                <Badge variant="outline" className={paymentStatusBadgeClass(order.payment.status)}>
                  {PAYMENT_STATUS_LABEL[order.payment.status]}
                </Badge>
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">No payment record on file.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
