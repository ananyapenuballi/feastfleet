"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import {
  clearCartAction,
  removeCartItemAction,
  updateCartItemQuantityAction,
} from "@/actions/cart";
import { notifyCartChanged } from "@/lib/cart/cart-events";
import { unitLineTotal } from "@/lib/cart/pricing";
import type { SerializedCart } from "@/lib/data/cart";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { SafeImage } from "@/components/restaurants/safe-image";
import { Button } from "@/components/ui/button";
import { CartSummaryPanel } from "@/components/cart/cart-summary-panel";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useGuestCartStore } from "@/store/guest-cart-store";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";

function OptionsLine({ options }: { options: SelectedOptionSnapshot[] }) {
  if (!options.length) return null;
  return <p className="mt-1 text-xs text-muted-foreground">{options.map((o) => o.optionName).join(" · ")}</p>;
}

type Props = {
  initialServerCart: SerializedCart | null;
  authenticatedOnServer: boolean;
};

export function CartPageClient({ initialServerCart, authenticatedOnServer }: Props) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [serverCart, setServerCart] = useState(initialServerCart);
  const [isPending, startTransition] = useTransition();

  const guestLines = useGuestCartStore((s) => s.lines);
  const guestRestaurantId = useGuestCartStore((s) => s.restaurantId);
  const guestRestaurantName = useGuestCartStore((s) => s.restaurantName);
  const guestRestaurantSlug = useGuestCartStore((s) => s.restaurantSlug);
  const guestDeliveryFee = useGuestCartStore((s) => s.deliveryFee);
  const guestFreeDelivery = useGuestCartStore((s) => s.freeDelivery);
  const guestUpdateQty = useGuestCartStore((s) => s.updateQuantity);
  const guestRemove = useGuestCartStore((s) => s.removeLine);
  const guestClear = useGuestCartStore((s) => s.clear);

  useEffect(() => {
    setServerCart(initialServerCart);
  }, [initialServerCart]);

  const isAuthed =
    Boolean(session?.user) || (status === "loading" && authenticatedOnServer);

  const summaryRestaurant = useMemo(() => {
    if (isAuthed && serverCart?.restaurant) {
      return {
        name: serverCart.restaurant.name,
        slug: serverCart.restaurant.slug,
        deliveryFee: serverCart.restaurant.deliveryFee,
        freeDelivery: serverCart.restaurant.freeDelivery,
      };
    }
    if (!isAuthed && guestRestaurantId) {
      return {
        name: guestRestaurantName,
        slug: guestRestaurantSlug,
        deliveryFee: guestDeliveryFee,
        freeDelivery: guestFreeDelivery,
      };
    }
    return null;
  }, [
    isAuthed,
    serverCart,
    guestRestaurantId,
    guestRestaurantName,
    guestRestaurantSlug,
    guestDeliveryFee,
    guestFreeDelivery,
  ]);

  const linesForSummary = useMemo(() => {
    if (isAuthed && serverCart?.items.length) {
      return serverCart.items.map((row) => ({
        quantity: row.quantity,
        basePrice: row.menuItem.price,
        selectedOptions: row.selectedOptions,
      }));
    }
    if (!isAuthed && guestLines.length) {
      return guestLines.map((l) => ({
        quantity: l.quantity,
        basePrice: l.basePrice,
        selectedOptions: l.selectedOptions,
      }));
    }
    return [];
  }, [isAuthed, serverCart, guestLines]);

  const hasLines = linesForSummary.length > 0;

  function runServer(mutate: () => Promise<void>) {
    startTransition(async () => {
      await mutate();
      notifyCartChanged();
      router.refresh();
    });
  }

  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Your cart</h1>
        <p className="mt-1 max-w-xl text-muted-foreground">
          One restaurant per cart. Adjust quantities here — totals refresh at checkout.
        </p>
      </div>

      {!isAuthed && hasLines ? (
        <div className="mb-6 rounded-lg border border-dashed bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          <span className="text-foreground font-medium">Browsing as a guest.</span>{" "}
          <Link
            href={`${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.cart)}`}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>{" "}
          to save this cart to your account (we&apos;ll import it if your saved cart is empty).
        </div>
      ) : null}

      {!hasLines ? (
        <div className="mx-auto max-w-md rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="h-7 w-7 text-muted-foreground" aria-hidden />
          </div>
          <p className="mt-6 font-medium">Nothing in your cart yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse restaurants, add dishes, and your bag will show up here. Guest carts stay on this device until
            you sign in.
          </p>
          <Button className="mt-8" asChild>
            <Link href={ROUTES.restaurants}>Browse restaurants</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {summaryRestaurant ? (
                <p className="text-sm text-muted-foreground">
                  Ordering from{" "}
                  <Link
                    href={`/restaurants/${summaryRestaurant.slug}`}
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    {summaryRestaurant.name}
                  </Link>
                </p>
              ) : (
                <span />
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                disabled={isPending}
                onClick={() => {
                  if (isAuthed) {
                    runServer(async () => {
                      await clearCartAction();
                    });
                  } else {
                    guestClear();
                    notifyCartChanged();
                  }
                }}
              >
                Clear cart
              </Button>
            </div>

            <ul className="space-y-3">
              {isAuthed && serverCart
                ? serverCart.items.map((row) => {
                    const fallback = row.menuItem.imageFallbackUrl ?? FALLBACK_IMG;
                    const unit = unitLineTotal(row.menuItem.price, row.selectedOptions);
                    const lineTotal = unit * row.quantity;
                    return (
                      <li
                        key={row.id}
                        className={cn(
                          "flex gap-4 rounded-xl border bg-card p-3 shadow-sm sm:p-4",
                          !row.menuItem.isAvailable && "opacity-70"
                        )}
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-24 sm:w-24">
                          <SafeImage
                            src={row.menuItem.imageUrl}
                            fallback={fallback}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold leading-snug">{row.menuItem.name}</p>
                              <OptionsLine options={row.selectedOptions} />
                              {row.specialInstructions ? (
                                <p className="mt-1 text-xs italic text-muted-foreground">
                                  Note: {row.specialInstructions}
                                </p>
                              ) : null}
                              {!row.menuItem.isAvailable ? (
                                <p className="mt-1 text-xs font-medium text-destructive">Currently unavailable</p>
                              ) : null}
                            </div>
                            <p className="shrink-0 text-sm font-semibold tabular-nums">{formatUsd(lineTotal)}</p>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1 rounded-md border bg-background">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={isPending || row.quantity <= 1}
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  runServer(async () => {
                                    await updateCartItemQuantityAction(row.id, row.quantity - 1);
                                  })
                                }
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="min-w-[2ch] text-center text-sm tabular-nums">{row.quantity}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={isPending || row.quantity >= 99}
                                aria-label="Increase quantity"
                                onClick={() =>
                                  runServer(async () => {
                                    await updateCartItemQuantityAction(row.id, row.quantity + 1);
                                  })
                                }
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              disabled={isPending}
                              onClick={() =>
                                runServer(async () => {
                                  await removeCartItemAction(row.id);
                                })
                              }
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })
                : guestLines.map((line) => {
                    const fallback = line.imageFallbackUrl ?? FALLBACK_IMG;
                    const unit = unitLineTotal(line.basePrice, line.selectedOptions);
                    const lineTotal = unit * line.quantity;
                    return (
                      <li key={line.clientLineId} className="flex gap-4 rounded-xl border bg-card p-3 shadow-sm sm:p-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-24 sm:w-24">
                          <SafeImage
                            src={line.imageUrl}
                            fallback={fallback}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="96px"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold leading-snug">{line.menuItemName}</p>
                              <OptionsLine options={line.selectedOptions} />
                              {line.specialInstructions ? (
                                <p className="mt-1 text-xs italic text-muted-foreground">
                                  Note: {line.specialInstructions}
                                </p>
                              ) : null}
                            </div>
                            <p className="shrink-0 text-sm font-semibold tabular-nums">{formatUsd(lineTotal)}</p>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1 rounded-md border bg-background">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={line.quantity <= 1}
                                aria-label="Decrease quantity"
                                onClick={() => guestUpdateQty(line.clientLineId, line.quantity - 1)}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="min-w-[2ch] text-center text-sm tabular-nums">{line.quantity}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={line.quantity >= 99}
                                aria-label="Increase quantity"
                                onClick={() => guestUpdateQty(line.clientLineId, line.quantity + 1)}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => {
                                guestRemove(line.clientLineId);
                                notifyCartChanged();
                              }}
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
            </ul>
          </div>

          <CartSummaryPanel
            lines={linesForSummary}
            restaurant={summaryRestaurant}
            checkoutHref={
              isAuthed && serverCart?.items.length ? ROUTES.checkout : null
            }
            loginForCheckoutHref={
              !isAuthed && guestLines.length
                ? `${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.checkout)}`
                : null
            }
          />
        </div>
      )}
    </div>
  );
}
