"use client";

import Link from "next/link";

import { buildCartSummary } from "@/lib/cart/pricing";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

type RestaurantSummary = {
  name: string;
  slug: string;
  deliveryFee: string;
  freeDelivery: boolean;
};

type LineForSummary = {
  quantity: number;
  basePrice: unknown;
  selectedOptions: SelectedOptionSnapshot[];
};

type Props = {
  lines: LineForSummary[];
  restaurant: RestaurantSummary | null;
  className?: string;
  /** When set, primary CTA goes to checkout (logged-in cart). */
  checkoutHref?: string | null;
  /** When set (e.g. guest with items), CTA encourages sign-in for checkout. */
  loginForCheckoutHref?: string | null;
};

export function CartSummaryPanel({
  lines,
  restaurant,
  className,
  checkoutHref,
  loginForCheckoutHref,
}: Props) {
  const { subtotal, serviceFee, deliveryFee, estimatedTotal } = buildCartSummary(lines, restaurant);

  return (
    <aside
      className={cn(
        "rounded-xl border bg-card p-5 shadow-sm lg:sticky lg:top-24 lg:self-start",
        className
      )}
    >
      <h2 className="text-lg font-semibold tracking-tight">Order summary</h2>
      {restaurant ? (
        <p className="mt-1 text-sm text-muted-foreground">
          From{" "}
          <Link href={`/restaurants/${restaurant.slug}`} className="font-medium text-foreground underline-offset-4 hover:underline">
            {restaurant.name}
          </Link>
        </p>
      ) : null}

      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="tabular-nums font-medium">{formatUsd(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Estimated delivery</dt>
          <dd className="tabular-nums font-medium">
            {restaurant?.freeDelivery ? "Free" : formatUsd(deliveryFee)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Service fee (est.)</dt>
          <dd className="tabular-nums font-medium">{formatUsd(serviceFee)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t pt-3 text-base">
          <dt className="font-semibold">Estimated total</dt>
          <dd className="tabular-nums font-bold">{formatUsd(estimatedTotal)}</dd>
        </div>
      </dl>

      <p className="mt-4 text-xs text-muted-foreground">
        Taxes and final fees are confirmed at checkout. Payment integration comes in a later step.
      </p>

      {checkoutHref ? (
        <Button className="mt-6 w-full" type="button" asChild>
          <Link href={checkoutHref}>Go to checkout</Link>
        </Button>
      ) : loginForCheckoutHref ? (
        <Button className="mt-6 w-full" type="button" variant="secondary" asChild>
          <Link href={loginForCheckoutHref}>Sign in to checkout</Link>
        </Button>
      ) : (
        <Button className="mt-6 w-full" type="button" disabled variant="secondary">
          Checkout
        </Button>
      )}
      <Button className="mt-2 w-full" variant="outline" type="button" asChild>
        <Link href={ROUTES.restaurants}>Browse restaurants</Link>
      </Button>
    </aside>
  );
}
