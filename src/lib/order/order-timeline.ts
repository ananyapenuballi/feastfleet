import { FulfillmentType, OrderStatus } from "@prisma/client";

import { isActiveOrderStatus, orderStatusProgressIndex } from "@/lib/order/order-status-rank";

export type OrderTimelineStepState = "complete" | "current" | "upcoming";

export type OrderTimelineStep = {
  id: string;
  title: string;
  description?: string;
  state: OrderTimelineStepState;
};

type MilestoneDef = {
  id: string;
  activeStatus: OrderStatus;
  deliveryOnly?: boolean;
  titleDelivery: string;
  titlePickup: string;
  descriptionDelivery?: string;
  descriptionPickup?: string;
};

const MILESTONES: MilestoneDef[] = [
  {
    id: "placed",
    activeStatus: OrderStatus.PENDING,
    titleDelivery: "Order placed",
    titlePickup: "Order placed",
    descriptionDelivery: "We’ve sent this to the restaurant.",
    descriptionPickup: "We’ve sent this to the restaurant.",
  },
  {
    id: "confirmed",
    activeStatus: OrderStatus.CONFIRMED,
    titleDelivery: "Restaurant confirmed",
    titlePickup: "Restaurant confirmed",
    descriptionDelivery: "The kitchen has accepted your order.",
    descriptionPickup: "The kitchen has accepted your order.",
  },
  {
    id: "preparing",
    activeStatus: OrderStatus.PREPARING,
    titleDelivery: "Being prepared",
    titlePickup: "Being prepared",
    descriptionDelivery: "Your food is being made.",
    descriptionPickup: "Your food is being made.",
  },
  {
    id: "ready",
    activeStatus: OrderStatus.READY,
    titleDelivery: "Ready — waiting for courier",
    titlePickup: "Ready for pickup",
    descriptionDelivery: "Hang tight while a courier claims this run.",
    descriptionPickup: "Head to the restaurant when you’re nearby.",
  },
  {
    id: "picked_up",
    activeStatus: OrderStatus.PICKED_UP,
    deliveryOnly: true,
    titleDelivery: "Courier picked up",
    titlePickup: "",
    descriptionDelivery: "Your order has left the restaurant.",
  },
  {
    id: "out",
    activeStatus: OrderStatus.OUT_FOR_DELIVERY,
    deliveryOnly: true,
    titleDelivery: "On the way",
    titlePickup: "",
    descriptionDelivery: "The courier is headed to you.",
  },
  {
    id: "delivered",
    activeStatus: OrderStatus.DELIVERED,
    titleDelivery: "Delivered",
    titlePickup: "Collected",
    descriptionDelivery: "Enjoy your meal!",
    descriptionPickup: "Thanks for picking up.",
  },
];

function milestoneIndexForStatus(
  milestones: MilestoneDef[],
  status: OrderStatus
): number {
  const i = milestones.findIndex((m) => m.activeStatus === status);
  return i === -1 ? -1 : i;
}

/**
 * Customer-facing vertical timeline. Pickup omits courier-only rows.
 * Cancelled orders only reach PENDING in current workflow — show placed + cancelled.
 */
export function buildCustomerOrderTimeline(
  status: OrderStatus,
  fulfillmentType: FulfillmentType
): OrderTimelineStep[] {
  if (status === OrderStatus.CANCELLED) {
    return [
      {
        id: "placed",
        title: "Order placed",
        description: "We received your request.",
        state: "complete",
      },
      {
        id: "cancelled",
        title: "Cancelled",
        description: "This order will not be prepared.",
        state: "current",
      },
    ];
  }

  const milestones = MILESTONES.filter((m) => !m.deliveryOnly || fulfillmentType === FulfillmentType.DELIVERY);

  if (orderStatusProgressIndex(status) === null) {
    return [];
  }

  const activeIdx = milestoneIndexForStatus(milestones, status);
  const terminalDone = status === OrderStatus.DELIVERED;

  return milestones.map((m, index) => {
    const title =
      fulfillmentType === FulfillmentType.DELIVERY ? m.titleDelivery : m.titlePickup;
    const description =
      fulfillmentType === FulfillmentType.DELIVERY ? m.descriptionDelivery : m.descriptionPickup;

    let state: OrderTimelineStepState;
    if (terminalDone) {
      state = "complete";
    } else if (activeIdx === -1) {
      state = "upcoming";
    } else if (index < activeIdx) {
      state = "complete";
    } else if (index === activeIdx) {
      state = "current";
    } else {
      state = "upcoming";
    }

    return {
      id: m.id,
      title,
      description,
      state,
    };
  });
}

export function orderNeedsLiveRefresh(status: OrderStatus): boolean {
  return isActiveOrderStatus(status);
}

