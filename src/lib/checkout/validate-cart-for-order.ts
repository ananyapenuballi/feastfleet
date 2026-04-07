import { RestaurantStatus } from "@prisma/client";

import type { CartWithItems } from "@/lib/data/cart";
import { computeSubtotal } from "@/lib/cart/pricing";
import type { SelectedOptionSnapshot } from "@/types/cart";

export type CartValidationResult =
  | { ok: true }
  | { ok: false; message: string };

export function validateCartForOrder(cart: CartWithItems | null): CartValidationResult {
  if (!cart) {
    return { ok: false, message: "Your cart is empty." };
  }
  if (!cart.items.length) {
    return { ok: false, message: "Your cart is empty." };
  }
  if (!cart.restaurantId || !cart.restaurant) {
    return { ok: false, message: "Your cart is missing restaurant information." };
  }

  const r = cart.restaurant;
  if (!r.isActive || r.status !== RestaurantStatus.ACTIVE) {
    return { ok: false, message: "This restaurant is not accepting orders right now." };
  }

  for (const row of cart.items) {
    if (!row.menuItem.isAvailable) {
      return { ok: false, message: `"${row.menuItem.name}" is no longer available. Update your cart and try again.` };
    }
    if (row.menuItem.restaurantId !== cart.restaurantId) {
      return { ok: false, message: "Your cart contains items from another restaurant." };
    }
  }

  const lines = cart.items.map((row) => ({
    quantity: row.quantity,
    basePrice: row.menuItem.price,
    selectedOptions: (row.selectedOptions as SelectedOptionSnapshot[] | null) ?? [],
  }));
  const subtotal = computeSubtotal(lines);

  if (r.minimumOrder != null) {
    const min = Number(r.minimumOrder);
    if (subtotal < min) {
      return {
        ok: false,
        message: `Minimum order for this restaurant is $${min.toFixed(2)}. Add more items to continue.`,
      };
    }
  }

  return { ok: true };
}
