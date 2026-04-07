import type { SelectedOptionSnapshot } from "@/types/cart";

const SERVICE_FEE_RATE = 0.05;
const SERVICE_FEE_MIN = 0.49;

export function sumOptionModifiers(options: SelectedOptionSnapshot[]): number {
  return options.reduce((acc, o) => acc + Number(o.priceModifier || 0), 0);
}

export function unitLineTotal(basePrice: unknown, options: SelectedOptionSnapshot[]): number {
  return Number(basePrice) + sumOptionModifiers(options);
}

export function computeSubtotal(
  lines: Array<{ quantity: number; basePrice: unknown; selectedOptions: SelectedOptionSnapshot[] }>
): number {
  return lines.reduce((acc, line) => acc + unitLineTotal(line.basePrice, line.selectedOptions) * line.quantity, 0);
}

export function computeServiceFee(subtotal: number): number {
  const pct = subtotal * SERVICE_FEE_RATE;
  return Math.max(pct, subtotal > 0 ? SERVICE_FEE_MIN : 0);
}

export function computeDeliveryFeeCents(freeDelivery: boolean, deliveryFee: unknown): number {
  if (freeDelivery) return 0;
  return Number(deliveryFee) || 0;
}

export function computeEstimatedTotal(subtotal: number, serviceFee: number, deliveryFee: number): number {
  return subtotal + serviceFee + deliveryFee;
}

export function buildCartSummary(
  lines: Array<{ quantity: number; basePrice: unknown; selectedOptions: SelectedOptionSnapshot[] }>,
  restaurant: { deliveryFee: unknown; freeDelivery: boolean } | null
) {
  const subtotal = computeSubtotal(lines);
  const serviceFee = computeServiceFee(subtotal);
  const deliveryFee = computeDeliveryFeeCents(
    restaurant?.freeDelivery ?? false,
    restaurant?.deliveryFee ?? 0
  );
  const estimatedTotal = computeEstimatedTotal(subtotal, serviceFee, deliveryFee);
  return { subtotal, serviceFee, deliveryFee, estimatedTotal };
}
