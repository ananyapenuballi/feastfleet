import { FulfillmentType, OrderStatus } from "@prisma/client";

/**
 * Short hero line under the title on the customer tracking page.
 */
export function getCustomerTrackingHeadline(
  status: OrderStatus,
  fulfillmentType: FulfillmentType,
  hasDriverAssigned: boolean
): string {
  switch (status) {
    case OrderStatus.PENDING:
      return "Waiting for the restaurant to confirm your order.";
    case OrderStatus.CONFIRMED:
      return "Confirmed — the kitchen will start preparing soon.";
    case OrderStatus.PREPARING:
      return "Your order is being prepared.";
    case OrderStatus.READY:
      if (fulfillmentType === FulfillmentType.PICKUP) {
        return "Ready for pickup at the restaurant.";
      }
      if (hasDriverAssigned) {
        return "A courier is assigned and should head to the restaurant.";
      }
      return "Waiting for a courier to pick up your order.";
    case OrderStatus.PICKED_UP:
      return "The courier picked up your order from the restaurant.";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "Your order is on the way.";
    case OrderStatus.DELIVERED:
      return fulfillmentType === FulfillmentType.PICKUP
        ? "Order completed — thanks for visiting."
        : "Delivered — enjoy your meal.";
    case OrderStatus.CANCELLED:
      return "This order was cancelled.";
    default:
      return "Track your order below.";
  }
}

export function getCustomerDriverAssignmentLabel(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.READY:
      return "Assigned — heading to restaurant";
    case OrderStatus.PICKED_UP:
      return "Picked up — leaving restaurant";
    case OrderStatus.OUT_FOR_DELIVERY:
      return "En route to you";
    case OrderStatus.DELIVERED:
      return "Completed";
    default:
      return "Assigned";
  }
}
