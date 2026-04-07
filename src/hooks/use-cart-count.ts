"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import { getCartCountAction } from "@/actions/cart";
import { CART_CHANGED_EVENT } from "@/lib/cart/cart-events";
import { useGuestCartStore } from "@/store/guest-cart-store";

export function useCartCount() {
  const { data: session } = useSession();
  const guestQty = useGuestCartStore((s) => s.lines.reduce((acc, l) => acc + l.quantity, 0));
  const [serverCount, setServerCount] = useState<number | null>(null);

  const authed = Boolean(session?.user);

  const refreshServer = useCallback(async () => {
    if (!authed) {
      setServerCount(null);
      return;
    }
    const r = await getCartCountAction();
    setServerCount(r.count);
  }, [authed]);

  useEffect(() => {
    void refreshServer();
  }, [refreshServer, session?.user?.id]);

  useEffect(() => {
    function onCart() {
      void refreshServer();
    }
    window.addEventListener(CART_CHANGED_EVENT, onCart);
    return () => window.removeEventListener(CART_CHANGED_EVENT, onCart);
  }, [refreshServer]);

  const count = authed ? (serverCount ?? 0) : guestQty;
  /** Logged-in users wait for first server count fetch before showing a badge (avoids flashing 0). */
  const ready = !authed || serverCount !== null;

  return { count, ready };
}
