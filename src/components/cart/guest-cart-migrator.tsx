"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

import { importGuestCartAction } from "@/actions/cart";
import { notifyCartChanged } from "@/lib/cart/cart-events";
import { useGuestCartStore } from "@/store/guest-cart-store";

/**
 * After sign-in, merges persisted guest cart into the server cart when the account cart is empty.
 */
export function GuestCartMigrator() {
  const { data: session, status } = useSession();
  const ranForUser = useRef<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      ranForUser.current = null;
    }
    if (status !== "authenticated" || !session?.user?.id) {
      return;
    }

    const userId = session.user.id;
    if (ranForUser.current === userId) return;

    const payload = useGuestCartStore.getState().getExportPayload();
    if (!payload) {
      ranForUser.current = userId;
      return;
    }

    ranForUser.current = userId;
    void (async () => {
      const res = await importGuestCartAction(payload);
      if (res.ok) {
        useGuestCartStore.getState().clear();
        notifyCartChanged();
      }
    })();
  }, [session?.user?.id, status]);

  return null;
}
