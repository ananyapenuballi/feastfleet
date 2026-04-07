import { FulfillmentType, OrderStatus } from "@prisma/client";

const BASE: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: "Pending",
  [OrderStatus.CONFIRMED]: "Confirmed",
  [OrderStatus.PREPARING]: "Preparing",
  [OrderStatus.READY]: "Ready",
  [OrderStatus.PICKED_UP]: "Courier picked up",
  [OrderStatus.OUT_FOR_DELIVERY]: "On the way",
  [OrderStatus.DELIVERED]: "Delivered",
  [OrderStatus.CANCELLED]: "Cancelled",
};

export function formatCustomerOrderStatus(
  status: OrderStatus,
  fulfillmentType: FulfillmentType
): string {
  if (status === OrderStatus.READY) {
    return fulfillmentType === FulfillmentType.DELIVERY
      ? "Waiting for courier"
      : "Ready for pickup";
  }
  return BASE[status];
}
