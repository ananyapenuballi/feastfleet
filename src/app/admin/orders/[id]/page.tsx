import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { OrderTrackingTimeline } from "@/components/orders/order-tracking-timeline";
import { DeliveryTrackingSection } from "@/components/tracking/delivery-tracking-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { getAdminOrder } from "@/lib/data/admin";
import { formatCustomerOrderStatus } from "@/lib/order/customer-order-labels";
import { orderNeedsLiveRefresh, buildCustomerOrderTimeline } from "@/lib/order/order-timeline";
import { formatUsd } from "@/lib/format";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { FulfillmentType, OrderStatus } from "@prisma/client";

import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, paymentStatusBadgeClass } from "@/lib/payment/labels";
import { buildDeliveryTrackingSnapshot } from "@/lib/tracking/delivery-tracking-snapshot";

type PageProps = { params: { id: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return { title: `Order ${params.id.slice(0, 8)}…` };
}

function OptionsLine({ options }: { options: SelectedOptionSnapshot[] }) {
  if (!options.length) return null;
  return (
    <p className="text-xs text-muted-foreground">{options.map((o) => o.optionName).join(" · ")}</p>
  );
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const order = await getAdminOrder(params.id);
  if (!order) notFound();

  const live = orderNeedsLiveRefresh(order.status);
  const timeline = buildCustomerOrderTimeline(order.status, order.fulfillmentType);
  const adminDeliverySnapshot =
    order.fulfillmentType === FulfillmentType.DELIVERY
      ? buildDeliveryTrackingSnapshot({
          fulfillmentType: order.fulfillmentType,
          status: order.status,
          hasDriverAssignment: Boolean(order.driverAssignment),
          restaurant: order.restaurant,
          address: order.address,
        })
      : null;

  return (
    <div className="space-y-8">
      <ActiveOrderPoller enabled={live} className="text-xs" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="mb-2 -ml-2 h-8 px-2" asChild>
            <Link href={ROUTES.adminOrders}>← All orders</Link>
          </Button>
          <p className="text-sm text-muted-foreground">Admin inspection</p>
          <h1 className="mt-1 break-all font-mono text-lg font-semibold">{order.id}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="secondary">
              {formatCustomerOrderStatus(order.status, order.fulfillmentType)}
            </Badge>
            <Badge variant="outline">
              {order.fulfillmentType === FulfillmentType.DELIVERY ? "Delivery" : "Pickup"}
            </Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Placed {order.createdAt.toLocaleString()}</p>
          {order.status === OrderStatus.CANCELLED && order.statusNote ? (
            <p className="mt-2 text-sm text-destructive">Note: {order.statusNote}</p>
          ) : null}
        </div>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <h2 className="font-semibold">Lifecycle (customer timeline)</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pickup omits courier milestones; delivery includes handoff and transit.
        </p>
        <div className="mt-4">
          <OrderTrackingTimeline steps={timeline} compact />
        </div>
      </section>

      {adminDeliverySnapshot ? (
        <DeliveryTrackingSection snapshot={adminDeliverySnapshot} variant="staff" />
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Customer</h2>
          <p className="mt-2 text-sm font-medium">{order.user.name}</p>
          <p className="text-sm text-muted-foreground">{order.user.email}</p>
          {order.user.phone ? <p className="text-sm">{order.user.phone}</p> : null}

          <h2 className="mt-8 font-semibold">Restaurant</h2>
          <p className="mt-2 text-sm">{order.restaurant.name}</p>
          <p className="text-sm text-muted-foreground">{order.restaurant.city}</p>

          {order.driverAssignment ? (
            <div className="mt-8">
              <h2 className="font-semibold">Assignment</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Driver {order.driverAssignment.driver.name} ({order.driverAssignment.driver.email})
              </p>
              <p className="text-xs text-muted-foreground">
                Claimed {order.driverAssignment.createdAt.toLocaleString()}
              </p>
            </div>
          ) : null}

          {order.fulfillmentType === FulfillmentType.DELIVERY && order.address ? (
            <div className="mt-8">
              <h2 className="font-semibold">Delivery address</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {order.address.addressLine1}
                {order.address.addressLine2 ? <>, {order.address.addressLine2}</> : null}
                <br />
                {[order.address.city, order.address.state, order.address.postalCode].filter(Boolean).join(", ")}
              </p>
            </div>
          ) : null}

          <h2 className="mt-8 mb-4 font-semibold">Items</h2>
          <ul className="space-y-4">
            {order.items.map((row) => {
              const options = (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [];
              return (
                <li key={row.id} className="border-b border-border/60 pb-4 last:border-0 last:pb-0">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        {row.quantity}× {row.nameSnapshot}
                      </p>
                      <OptionsLine options={options} />
                      {row.specialInstructions ? (
                        <p className="mt-1 text-xs italic text-muted-foreground">Note: {row.specialInstructions}</p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">{formatUsd(row.lineTotal)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Totals</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{formatUsd(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="tabular-nums">{formatUsd(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Service fee</dt>
              <dd className="tabular-nums">{formatUsd(order.serviceFee)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="tabular-nums">{formatUsd(order.taxTotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatUsd(order.total)}</dd>
            </div>
          </dl>
          <Button className="mt-6 w-full" variant="outline" asChild>
            <Link href={`/restaurants/${order.restaurant.slug}`} target="_blank" rel="noreferrer">
              Open restaurant
            </Link>
          </Button>

          <section className="mt-6 rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Payment</h2>
            {order.payment ? (
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd>
                    <Badge variant="outline">{PAYMENT_METHOD_LABEL[order.payment.method]}</Badge>
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    <Badge variant="outline" className={paymentStatusBadgeClass(order.payment.status)}>
                      {PAYMENT_STATUS_LABEL[order.payment.status]}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="tabular-nums font-medium">{formatUsd(order.payment.amount)}</dd>
                </div>
                {order.payment.providerRef ? (
                  <div className="pt-1">
                    <dt className="text-muted-foreground">Provider ref</dt>
                    <dd className="mt-1 break-all font-mono text-xs">{order.payment.providerRef}</dd>
                  </div>
                ) : null}
                {order.payment.failureReason ? (
                  <p className="pt-2 text-sm text-destructive">{order.payment.failureReason}</p>
                ) : null}
                <p className="pt-2 text-xs text-muted-foreground">
                  Recorded {order.payment.createdAt.toLocaleString()}
                </p>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No payment record for this order.</p>
            )}
          </section>
        </section>
      </div>
    </div>
  );
}
