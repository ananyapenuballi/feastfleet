import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";

import { OrderReviewForm } from "@/components/reviews/order-review-form";
import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { OrderTrackingTimeline } from "@/components/orders/order-tracking-timeline";
import { DeliveryTrackingSection } from "@/components/tracking/delivery-tracking-section";
import { authOptions } from "@/lib/auth/options";
import { getOrderForUser } from "@/lib/data/orders";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { FulfillmentType, OrderStatus } from "@prisma/client";

import { formatCustomerOrderStatus } from "@/lib/order/customer-order-labels";
import { orderNeedsLiveRefresh, buildCustomerOrderTimeline } from "@/lib/order/order-timeline";
import { restaurantStatusBadgeClass } from "@/lib/order/restaurant-order-labels";
import {
  getCustomerDriverAssignmentLabel,
  getCustomerTrackingHeadline,
} from "@/lib/order/tracking-headline";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
  paymentStatusBadgeClass,
} from "@/lib/payment/labels";
import { cn } from "@/lib/utils";
import { buildDeliveryTrackingSnapshot } from "@/lib/tracking/delivery-tracking-snapshot";

type PageProps = { params: { id: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return { title: `Track order ${params.id.slice(0, 8)}…` };
}

function OptionsLine({ options }: { options: SelectedOptionSnapshot[] }) {
  if (!options.length) return null;
  return <p className="text-xs text-muted-foreground">{options.map((o) => o.optionName).join(" · ")}</p>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(`${ROUTES.login}?callbackUrl=${encodeURIComponent(`${ROUTES.orders}/${params.id}`)}`);
  }

  const order = await getOrderForUser(params.id, session.user.id);
  if (!order) notFound();

  const live = orderNeedsLiveRefresh(order.status);
  const timeline = buildCustomerOrderTimeline(order.status, order.fulfillmentType);
  const hasDriver = Boolean(order.driverAssignment);
  const headline = getCustomerTrackingHeadline(order.status, order.fulfillmentType, hasDriver);

  const pageTitle =
    order.status === OrderStatus.CANCELLED
      ? "Order cancelled"
      : order.status === OrderStatus.DELIVERED
        ? "Order complete"
        : "Track your order";

  const deliveryTrackingSnapshot =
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
    <div className="container max-w-screen-lg px-4 py-10 md:px-6">
      <ActiveOrderPoller
        enabled={live}
        className="mb-4 text-xs"
      />

      <div
        className={
          live
            ? "rounded-xl border border-primary/25 bg-primary/[0.04] p-5 shadow-sm md:p-6"
            : "rounded-xl border bg-card p-5 shadow-sm md:p-6"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">
              {live ? "In progress — we’ll keep this page up to date." : "Thanks for ordering with us."}
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">{pageTitle}</h1>
            <p className="mt-2 max-w-xl text-sm text-foreground/90">{headline}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Order ID <span className="font-mono text-foreground">{order.id}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline" className={restaurantStatusBadgeClass(order.status)}>
                {formatCustomerOrderStatus(order.status, order.fulfillmentType)}
              </Badge>
              <Badge variant="secondary">
                {order.fulfillmentType === FulfillmentType.DELIVERY ? "Delivery" : "Pickup"}
              </Badge>
              {live ? (
                <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                  Active order
                </Badge>
              ) : null}
            </div>
            {order.statusNote ? (
              <p
                className={cn(
                  "mt-3 text-sm",
                  order.status === OrderStatus.CANCELLED ? "text-destructive" : "text-muted-foreground"
                )}
              >
                <span className="font-medium text-foreground">Update: </span>
                {order.statusNote}
              </p>
            ) : null}
          </div>
          <Button variant="outline" asChild>
            <Link href={ROUTES.orders}>All orders</Link>
          </Button>
        </div>

        {order.status === OrderStatus.DELIVERED ? (
          <div className="mt-6 max-w-lg border-t border-border/60 pt-6">
            {order.review ? (
              <p className="text-sm text-muted-foreground">
                Thanks — your review is published on{" "}
                <Link href={`/restaurants/${order.restaurant.slug}`} className="font-medium text-primary hover:underline">
                  {order.restaurant.name}
                </Link>
                .
              </p>
            ) : (
              <OrderReviewForm orderId={order.id} restaurantName={order.restaurant.name} />
            )}
          </div>
        ) : null}
      </div>

      <div className="mt-8 space-y-8">
        <section className="rounded-xl border bg-card p-5 shadow-sm md:p-6">
          <h2 className="text-lg font-semibold">Progress</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.fulfillmentType === FulfillmentType.PICKUP
              ? "Pickup orders skip courier steps."
              : "Delivery updates when the restaurant and courier move forward."}
          </p>
          <div className="mt-6">
            <OrderTrackingTimeline steps={timeline} />
          </div>
        </section>

        {deliveryTrackingSnapshot ? (
          <DeliveryTrackingSection snapshot={deliveryTrackingSnapshot} variant="customer" />
        ) : null}

        {order.fulfillmentType === FulfillmentType.DELIVERY && order.driverAssignment ? (
          <section className="rounded-xl border bg-card p-5 shadow-sm md:p-6">
            <h2 className="text-lg font-semibold">Your courier</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {getCustomerDriverAssignmentLabel(order.status)}
            </p>
            <div className="mt-4 rounded-lg border bg-muted/30 p-4">
              <p className="font-medium">{order.driverAssignment.driver.name}</p>
              {order.driverAssignment.driver.phone ? (
                <p className="mt-1 text-sm text-muted-foreground">{order.driverAssignment.driver.phone}</p>
              ) : null}
              <p className="mt-1 text-sm text-muted-foreground">{order.driverAssignment.driver.email}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Assigned {order.driverAssignment.createdAt.toLocaleString()}
              </p>
            </div>
          </section>
        ) : order.fulfillmentType === FulfillmentType.DELIVERY &&
          order.status === OrderStatus.READY &&
          !order.driverAssignment ? (
          <section className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-5 shadow-sm md:p-6">
            <h2 className="text-lg font-semibold">Courier</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your order is ready — we&apos;re matching a driver. The map updates as soon as someone claims this
              delivery.
            </p>
          </section>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">{order.restaurant.name}</h2>
            <Link
              href={`/restaurants/${order.restaurant.slug}`}
              className="mt-1 text-sm text-primary underline-offset-4 hover:underline"
            >
              View restaurant
            </Link>
            {order.fulfillmentType === FulfillmentType.PICKUP ? (
              <div className="mt-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Pickup location</p>
                <p className="mt-1">{order.restaurant.addressText}</p>
                <p>{[order.restaurant.city, order.restaurant.state].filter(Boolean).join(", ")}</p>
              </div>
            ) : null}

            <ul className="mt-6 space-y-4">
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
                          <p className="mt-1 text-xs italic text-muted-foreground">
                            Note: {row.specialInstructions}
                          </p>
                        ) : null}
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">{formatUsd(row.lineTotal)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="space-y-6">
            {order.fulfillmentType === FulfillmentType.DELIVERY && order.address ? (
              <section className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold">Deliver to</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {order.address.addressLine1}
                  {order.address.addressLine2 ? <>, {order.address.addressLine2}</> : null}
                  <br />
                  {[order.address.city, order.address.state, order.address.postalCode].filter(Boolean).join(", ")}
                </p>
                {order.address.instructions ? (
                  <p className="mt-2 text-sm text-muted-foreground">Note: {order.address.instructions}</p>
                ) : null}
              </section>
            ) : order.fulfillmentType === FulfillmentType.PICKUP ? (
              <section className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold">Pickup</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Use the pickup location under your items. Head over when the restaurant marks your order ready.
                </p>
              </section>
            ) : null}

            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="font-semibold">Payment</h2>
              {order.payment ? (
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground">Method</span>
                    <Badge variant="outline">{PAYMENT_METHOD_LABEL[order.payment.method]}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant="outline" className={paymentStatusBadgeClass(order.payment.status)}>
                      {PAYMENT_STATUS_LABEL[order.payment.status]}
                    </Badge>
                  </div>
                  {order.payment.providerRef ? (
                    <p className="text-xs text-muted-foreground">
                      Reference <span className="font-mono text-foreground">{order.payment.providerRef}</span>
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No payment record for this order (placed before online payments were enabled).
                </p>
              )}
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
              <p className="mt-4 text-xs text-muted-foreground">Placed {order.createdAt.toLocaleString()}.</p>
            </section>

            <Button className="w-full" asChild>
              <Link href={ROUTES.restaurants}>Browse more restaurants</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
