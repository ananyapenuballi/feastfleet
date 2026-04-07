import type { Metadata } from "next";
import { getServerSession } from "next-auth";

import { CartPageClient } from "@/components/cart/cart-page-client";
import { authOptions } from "@/lib/auth/options";
import { getCartForUser, serializeCartForClient } from "@/lib/data/cart";

export const metadata: Metadata = {
  title: "Cart",
  description: "Your cart.",
};

export default async function CartPage() {
  const session = await getServerSession(authOptions);
  const authenticatedOnServer = Boolean(session?.user?.id);

  let initialServerCart = null;
  if (authenticatedOnServer && session?.user?.id) {
    const cart = await getCartForUser(session.user.id);
    initialServerCart = cart ? serializeCartForClient(cart) : null;
  }

  return (
    <CartPageClient initialServerCart={initialServerCart} authenticatedOnServer={authenticatedOnServer} />
  );
}
