import { FulfillmentType, OrderStatus } from "@prisma/client";

/** Kitchen-facing copy: PENDING = customer placed, awaiting accept/reject. */
export const RESTAURANT_STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "Placed",
  [OrderStatus.CONFIRMED]: "Confirmed",
  [OrderStatus.PREPARING]: "Preparing",
  [OrderStatus.READY]: "Ready",
  [OrderStatus.PICKED_UP]: "Picked up",
  [OrderStatus.OUT_FOR_DELIVERY]: "Out for delivery",
  [OrderStatus.DELIVERED]: "Delivered",
  [OrderStatus.CANCELLED]: "Cancelled",
};

export function restaurantStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.PENDING:
      return "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100";
    case OrderStatus.CONFIRMED:
      return "border-sky-500/40 bg-sky-500/10 text-sky-950 dark:text-sky-100";
    case OrderStatus.PREPARING:
      return "border-violet-500/40 bg-violet-500/10 text-violet-950 dark:text-violet-100";
    case OrderStatus.READY:
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100";
    case OrderStatus.PICKED_UP:
      return "border-teal-500/40 bg-teal-500/10 text-teal-950 dark:text-teal-100";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "border-cyan-500/40 bg-cyan-500/10 text-cyan-950 dark:text-cyan-100";
    case OrderStatus.DELIVERED:
      return "border-muted-foreground/30 bg-muted text-foreground";
    case OrderStatus.CANCELLED:
      return "border-destructive/40 bg-destructive/10 text-destructive";
  }
}

export function readyActionLabel(fulfillment: FulfillmentType): string {
  return fulfillment === FulfillmentType.PICKUP ? "Ready for pickup" : "Ready for driver";
}

export function markDeliveredLabel(fulfillment: FulfillmentType): string {
  return fulfillment === FulfillmentType.PICKUP ? "Mark picked up" : "Mark delivered";
}
