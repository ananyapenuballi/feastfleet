import { OrderStatus } from "@prisma/client";

const ORDER: OrderStatus[] = [
  OrderStatus.PENDING,
  OrderStatus.CONFIRMED,
  OrderStatus.PREPARING,
  OrderStatus.READY,
  OrderStatus.PICKED_UP,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.DELIVERED,
];

/** Monotonic index along the happy path (excludes CANCELLED). */
export function orderStatusProgressIndex(status: OrderStatus): number | null {
  if (status === OrderStatus.CANCELLED) return null;
  const i = ORDER.indexOf(status);
  return i === -1 ? null : i;
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return status === OrderStatus.DELIVERED || status === OrderStatus.CANCELLED;
}

export function isActiveOrderStatus(status: OrderStatus): boolean {
  return !isTerminalOrderStatus(status);
}
