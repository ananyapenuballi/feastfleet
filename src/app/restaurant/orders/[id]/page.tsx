import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";

import { ActiveOrderPoller } from "@/components/orders/active-order-poller";
import { OrderTrackingTimeline } from "@/components/orders/order-tracking-timeline";
import { DeliveryTrackingSection } from "@/components/tracking/delivery-tracking-section";
import { RestaurantOrderActions } from "@/components/restaurant/restaurant-order-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getOrderForRestaurantStaff } from "@/lib/data/restaurant-orders";
import { getStaffRestaurantIds } from "@/lib/data/restaurant-staff";
import { formatUsd } from "@/lib/format";
import {
  RESTAURANT_STATUS_LABEL,
  restaurantStatusBadgeClass,
} from "@/lib/order/restaurant-order-labels";
import { orderNeedsLiveRefresh, buildCustomerOrderTimeline } from "@/lib/order/order-timeline";
import { allowedRestaurantActions } from "@/lib/order/restaurant-transitions";
import { buildDeliveryTrackingSnapshot } from "@/lib/tracking/delivery-tracking-snapshot";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { FulfillmentType, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";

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

export default async function RestaurantOrderDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const restaurantIds = await getStaffRestaurantIds(session.user.id);
  const order = await getOrderForRestaurantStaff(params.id, restaurantIds);
  if (!order) notFound();

  const actions = allowedRestaurantActions(order.status, order.fulfillmentType);
  const live = orderNeedsLiveRefresh(order.status);
  const timeline = buildCustomerOrderTimeline(order.status, order.fulfillmentType);
  const staffDeliverySnapshot =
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
          <p className="text-sm text-muted-foreground">Order</p>
          <h2 className="mt-1 break-all font-mono text-sm font-semibold tracking-tight sm:text-base">
            {order.id}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="outline" className={restaurantStatusBadgeClass(order.status)}>
              {RESTAURANT_STATUS_LABEL[order.status]}
            </Badge>
            <Badge variant="secondary">
              {order.fulfillmentType === FulfillmentType.DELIVERY ? "Delivery" : "Pickup"}
            </Badge>
            {order.payment ? (
              <Badge variant="outline">
                {order.payment.method === PaymentMethod.CASH_ON_DELIVERY
                  ? "Cash on delivery"
                  : order.payment.status === PaymentStatus.SUCCEEDED
                    ? "Paid"
                    : "Card pending"}
              </Badge>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Placed {order.createdAt.toLocaleString()}
          </p>
          {order.status === OrderStatus.CANCELLED && order.statusNote ? (
            <p className="mt-2 text-sm text-destructive">
              <span className="font-medium">Reason: </span>
              {order.statusNote}
            </p>
          ) : null}
        </div>
        <Button variant="outline" asChild>
          <Link href={ROUTES.restaurantOrders}>All orders</Link>
        </Button>
      </div>

      <section className="rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold">Customer-visible progress</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Same milestones the guest sees on their tracking page (pickup hides courier steps).
        </p>
        <div className="mt-4">
          <OrderTrackingTimeline steps={timeline} compact />
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold">Customer</h3>
          <p className="mt-2 text-sm font-medium">{order.user.name}</p>
          <p className="text-sm text-muted-foreground">{order.user.email}</p>
          {order.user.phone ? (
            <p className="text-sm text-muted-foreground">{order.user.phone}</p>
          ) : null}

          <h3 className="mt-8 font-semibold">Restaurant</h3>
          <p className="mt-2 text-sm">{order.restaurant.name}</p>

          {order.fulfillmentType === FulfillmentType.DELIVERY && order.address ? (
            <div className="mt-8">
              <h3 className="font-semibold">Deliver to</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {order.address.recipientName ? (
                  <>
                    {order.address.recipientName}
                    <br />
                  </>
                ) : null}
                {order.address.addressLine1}
                {order.address.addressLine2 ? <>, {order.address.addressLine2}</> : null}
                <br />
                {[order.address.city, order.address.state, order.address.postalCode]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {order.address.instructions ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Instructions: {order.address.instructions}
                </p>
              ) : null}
            </div>
          ) : order.fulfillmentType === FulfillmentType.PICKUP ? (
            <div className="mt-8">
              <h3 className="font-semibold">Pickup</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Customer will collect at {order.restaurant.name}.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{order.restaurant.addressText}</p>
              {order.restaurant.city ? (
                <p className="text-sm text-muted-foreground">{order.restaurant.city}</p>
              ) : null}
            </div>
          ) : null}

          {order.fulfillmentType === FulfillmentType.DELIVERY ? (
            <div className="mt-8 rounded-lg border border-dashed bg-muted/20 p-4">
              <h3 className="font-semibold">Courier</h3>
              {order.driverAssignment ? (
                <div className="mt-2 text-sm text-muted-foreground">
                  <p>
                    Assigned to{" "}
                    <span className="font-medium text-foreground">
                      {order.driverAssignment.driver.name}
                    </span>
                  </p>
                  <p>{order.driverAssignment.driver.email}</p>
                  {order.driverAssignment.driver.phone ? (
                    <p>{order.driverAssignment.driver.phone}</p>
                  ) : null}
                  <p className="mt-1 text-xs">Claimed {order.driverAssignment.createdAt.toLocaleString()}</p>
                </div>
              ) : order.status === OrderStatus.READY ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  Waiting for an online driver to claim this run from the open pool.
                </p>
              ) : order.status === OrderStatus.PICKED_UP || order.status === OrderStatus.OUT_FOR_DELIVERY ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  A driver is handling this delivery. Status updates on the customer timeline.
                </p>
              ) : null}
            </div>
          ) : null}

          {staffDeliverySnapshot ? (
            <div className="mt-8">
              <DeliveryTrackingSection snapshot={staffDeliverySnapshot} variant="staff" />
            </div>
          ) : null}

          <div className="mt-8">
            <h3 className="mb-4 font-semibold">Line items</h3>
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
                          <p className="mt-1 text-xs italic text-muted-foreground">
                            Note: {row.specialInstructions}
                          </p>
                        ) : null}
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatUsd(row.lineTotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Staff actions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Delivery orders hand off to drivers after you mark them ready. Pickup orders are completed here
              when the guest collects.
            </p>
            <div className="mt-4">
              <RestaurantOrderActions
                orderId={order.id}
                fulfillmentType={order.fulfillmentType}
                allowedActions={actions}
              />
            </div>
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Totals</h3>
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
          </section>
        </div>
      </div>
    </div>
  );
}
