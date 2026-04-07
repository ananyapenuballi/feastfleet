import { OrderStatus } from "@prisma/client";

export const DRIVER_ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "Placed",
  [OrderStatus.CONFIRMED]: "Confirmed",
  [OrderStatus.PREPARING]: "Preparing",
  [OrderStatus.READY]: "At restaurant",
  [OrderStatus.PICKED_UP]: "Picked up",
  [OrderStatus.OUT_FOR_DELIVERY]: "On the way",
  [OrderStatus.DELIVERED]: "Delivered",
  [OrderStatus.CANCELLED]: "Cancelled",
};

export function driverStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.READY:
      return "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100";
    case OrderStatus.PICKED_UP:
      return "border-teal-500/40 bg-teal-500/10 text-teal-950 dark:text-teal-100";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "border-cyan-500/40 bg-cyan-500/10 text-cyan-950 dark:text-cyan-100";
    case OrderStatus.DELIVERED:
      return "border-muted-foreground/30 bg-muted text-foreground";
    default:
      return "border-border bg-card text-muted-foreground";
  }
}
