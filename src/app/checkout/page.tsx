import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { CheckoutPageClient } from "@/components/checkout/checkout-page-client";
import { validateCartForOrder } from "@/lib/checkout/validate-cart-for-order";
import { authOptions } from "@/lib/auth/options";
import { getCartForUser, serializeCartForClient } from "@/lib/data/cart";
import { listAddressesForUser } from "@/lib/data/addresses";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order.",
};

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(`${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.checkout)}`);
  }

  const userId = session.user.id;
  const cart = await getCartForUser(userId);

  if (!cart?.items.length) {
    redirect(ROUTES.cart);
  }

  const validation = validateCartForOrder(cart);
  const initialError = validation.ok ? null : validation.message;

  const addresses = await listAddressesForUser(userId);

  const addressRows = addresses.map((a) => ({
    id: a.id,
    label: a.label,
    recipientName: a.recipientName,
    addressLine1: a.addressLine1,
    addressLine2: a.addressLine2,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
    instructions: a.instructions,
    isDefault: a.isDefault,
  }));

  const serializedCart = serializeCartForClient(cart);

  return (
    <CheckoutPageClient
      cart={serializedCart}
      addresses={addressRows}
      initialCartError={initialError}
    />
  );
}
