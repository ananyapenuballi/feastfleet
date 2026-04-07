import {
  computeDeliveryFeeCents,
  computeServiceFee,
  computeSubtotal,
  computeEstimatedTotal,
} from "@/lib/cart/pricing";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { FulfillmentType } from "@prisma/client";

type Line = {
  quantity: number;
  basePrice: unknown;
  selectedOptions: SelectedOptionSnapshot[];
};

type RestaurantFees = {
  deliveryFee: unknown;
  freeDelivery: boolean;
};

/** Placeholder until tax rules are defined. */
export function computeTaxTotal(): number {
  return 0;
}

export function buildCheckoutTotals(
  lines: Line[],
  restaurant: RestaurantFees | null,
  fulfillmentType: FulfillmentType
) {
  const subtotal = computeSubtotal(lines);
  const serviceFee = computeServiceFee(subtotal);
  const deliveryFee =
    fulfillmentType === FulfillmentType.PICKUP
      ? 0
      : computeDeliveryFeeCents(restaurant?.freeDelivery ?? false, restaurant?.deliveryFee ?? 0);
  const taxTotal = computeTaxTotal();
  const total = computeEstimatedTotal(subtotal, serviceFee, deliveryFee) + taxTotal;
  return { subtotal, serviceFee, deliveryFee, taxTotal, total };
}
