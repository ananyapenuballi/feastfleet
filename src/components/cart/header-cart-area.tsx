"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { ShoppingBag } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { getCartBundleAction } from "@/actions/cart";
import { buildCartSummary, unitLineTotal } from "@/lib/cart/pricing";
import { CART_CHANGED_EVENT } from "@/lib/cart/cart-events";
import type { SerializedCart } from "@/lib/data/cart";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { useCartCount } from "@/hooks/use-cart-count";
import { useGuestCartStore } from "@/store/guest-cart-store";
import type { GuestCartLine } from "@/types/cart";

export function HeaderCartArea() {
  const { data: session } = useSession();
  const { count, ready } = useCartCount();
  const [open, setOpen] = useState(false);
  const [serverSnapshot, setServerSnapshot] = useState<SerializedCart | null>(null);

  const guestLines = useGuestCartStore((s) => s.lines);
  const guestMeta = useGuestCartStore(
    useShallow((s) => ({
      name: s.restaurantName,
      slug: s.restaurantSlug,
      deliveryFee: s.deliveryFee,
      freeDelivery: s.freeDelivery,
    }))
  );

  const loadServer = useCallback(async () => {
    const snap = await getCartBundleAction();
    setServerSnapshot(snap);
  }, []);

  useEffect(() => {
    void loadServer();
  }, [loadServer, session?.user?.id]);

  useEffect(() => {
    function onCart() {
      void loadServer();
    }
    window.addEventListener(CART_CHANGED_EVENT, onCart);
    return () => window.removeEventListener(CART_CHANGED_EVENT, onCart);
  }, [loadServer]);

  useEffect(() => {
    if (open && session?.user) void loadServer();
  }, [open, session?.user, loadServer]);

  const serverItems = serverSnapshot?.items ?? [];
  const useServer = Boolean(session?.user);
  const rows: SerializedCart["items"] | GuestCartLine[] = useServer ? serverItems : guestLines;

  const previewRestaurant = useMemo(() => {
    if (useServer && serverSnapshot?.restaurant) return serverSnapshot.restaurant;
    if (!useServer && guestLines.length) {
      return {
        id: "",
        name: guestMeta.name,
        slug: guestMeta.slug,
        deliveryFee: guestMeta.deliveryFee,
        freeDelivery: guestMeta.freeDelivery,
        minimumOrder: null as string | null,
      };
    }
    return null;
  }, [useServer, serverSnapshot, guestLines.length, guestMeta]);

  const linesForSummary = useMemo(() => {
    if (!rows.length) return [];
    if (useServer) {
      return (rows as SerializedCart["items"]).map((row) => ({
        quantity: row.quantity,
        basePrice: row.menuItem.price,
        selectedOptions: row.selectedOptions,
      }));
    }
    return (rows as GuestCartLine[]).map((l) => ({
      quantity: l.quantity,
      basePrice: l.basePrice,
      selectedOptions: l.selectedOptions,
    }));
  }, [rows, useServer]);

  const summary =
    linesForSummary.length && previewRestaurant
      ? buildCartSummary(linesForSummary, previewRestaurant)
      : null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Open cart preview">
          <ShoppingBag className="h-5 w-5" />
          {ready && count > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {count > 99 ? "99+" : count}
            </span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>Cart</SheetTitle>
          {previewRestaurant ? (
            <p className="text-sm text-muted-foreground">
              {previewRestaurant.name}
              {useServer ? null : (
                <>
                  {" "}
                  · <span className="text-xs">Guest — sign in to save</span>
                </>
              )}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Your bag is empty.</p>
          )}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {!rows.length ? (
            <p className="text-sm text-muted-foreground">Add items from a restaurant menu to see them here.</p>
          ) : (
            <ul className="space-y-3">
              {useServer
                ? (rows as SerializedCart["items"]).map((row) => {
                    const unit = unitLineTotal(row.menuItem.price, row.selectedOptions);
                    return (
                      <li key={row.id} className="flex justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium leading-snug">
                            {row.quantity}× {row.menuItem.name}
                          </p>
                          {row.selectedOptions.length ? (
                            <p className="text-xs text-muted-foreground">
                              {row.selectedOptions.map((o) => o.optionName).join(" · ")}
                            </p>
                          ) : null}
                        </div>
                        <p className="shrink-0 tabular-nums text-muted-foreground">{formatUsd(unit * row.quantity)}</p>
                      </li>
                    );
                  })
                : (rows as GuestCartLine[]).map((row) => {
                    const unit = unitLineTotal(row.basePrice, row.selectedOptions);
                    return (
                      <li key={row.clientLineId} className="flex justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium leading-snug">
                            {row.quantity}× {row.menuItemName}
                          </p>
                          {row.selectedOptions.length ? (
                            <p className="text-xs text-muted-foreground">
                              {row.selectedOptions.map((o) => o.optionName).join(" · ")}
                            </p>
                          ) : null}
                        </div>
                        <p className="shrink-0 tabular-nums text-muted-foreground">{formatUsd(unit * row.quantity)}</p>
                      </li>
                    );
                  })}
            </ul>
          )}
        </div>

        {summary ? (
          <div className="border-t bg-muted/30 px-6 py-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Estimated total</span>
              <span className="font-semibold tabular-nums">{formatUsd(summary.estimatedTotal)}</span>
            </div>
          </div>
        ) : null}

        <div className="mt-auto border-t p-4">
          <Button className="w-full" asChild>
            <Link href={ROUTES.cart} onClick={() => setOpen(false)}>
              View full cart
            </Link>
          </Button>
          {!useServer ? (
            <Button className="mt-2 w-full" variant="outline" asChild>
              <Link href={`${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.cart)}`} onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </Button>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
