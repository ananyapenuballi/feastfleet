import { FulfillmentType, OrderStatus } from "@prisma/client";

/** Staff actions mapped to target statuses (server validates current state). */
export type RestaurantOrderActionKind =
  | "accept"
  | "reject"
  | "start_preparing"
  | "mark_ready"
  | "mark_delivered";

export function targetStatusForAction(action: RestaurantOrderActionKind): OrderStatus | null {
  switch (action) {
    case "accept":
      return OrderStatus.CONFIRMED;
    case "reject":
      return OrderStatus.CANCELLED;
    case "start_preparing":
      return OrderStatus.PREPARING;
    case "mark_ready":
      return OrderStatus.READY;
    case "mark_delivered":
      return OrderStatus.DELIVERED;
    default:
      return null;
  }
}

/**
 * Returns whether `current` may transition to `next` for restaurant staff.
 * Delivery handoff (READY → PICKED_UP → OUT_FOR_DELIVERY → DELIVERED) is driver-only.
 */
export function canTransitionRestaurantOrder(
  current: OrderStatus,
  next: OrderStatus,
  fulfillmentType: FulfillmentType
): boolean {
  if (current === OrderStatus.CANCELLED || current === OrderStatus.DELIVERED) {
    return false;
  }

  if (next === OrderStatus.PICKED_UP || next === OrderStatus.OUT_FOR_DELIVERY) {
    return false;
  }

  if (next === OrderStatus.CONFIRMED) {
    return current === OrderStatus.PENDING;
  }
  if (next === OrderStatus.CANCELLED) {
    return current === OrderStatus.PENDING;
  }
  if (next === OrderStatus.PREPARING) {
    return current === OrderStatus.CONFIRMED;
  }
  if (next === OrderStatus.READY) {
    return current === OrderStatus.PREPARING;
  }
  if (next === OrderStatus.DELIVERED) {
    return fulfillmentType === FulfillmentType.PICKUP && current === OrderStatus.READY;
  }

  return false;
}

export function allowedRestaurantActions(
  status: OrderStatus,
  fulfillmentType: FulfillmentType
): RestaurantOrderActionKind[] {
  const actions: RestaurantOrderActionKind[] = [];
  if (status === OrderStatus.PENDING) {
    actions.push("accept", "reject");
  }
  if (status === OrderStatus.CONFIRMED) {
    actions.push("start_preparing");
  }
  if (status === OrderStatus.PREPARING) {
    actions.push("mark_ready");
  }
  if (status === OrderStatus.READY && fulfillmentType === FulfillmentType.PICKUP) {
    actions.push("mark_delivered");
  }
  return actions;
}
