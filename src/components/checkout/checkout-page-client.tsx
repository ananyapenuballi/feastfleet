"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";

import { PAYMENT_METHOD_LABEL } from "@/lib/payment/labels";

import { createCheckoutAddressAction, placeOrderAction } from "@/actions/checkout";
import { notifyCartChanged } from "@/lib/cart/cart-events";
import { unitLineTotal } from "@/lib/cart/pricing";
import { buildCheckoutTotals } from "@/lib/checkout/totals";
import type { SerializedCart } from "@/lib/data/cart";
import type { SelectedOptionSnapshot } from "@/types/cart";
import { SafeImage } from "@/components/restaurants/safe-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AddressLabel, FulfillmentType, PaymentMethod } from "@prisma/client";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";

export type CheckoutAddressRow = {
  id: string;
  label: AddressLabel;
  recipientName: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  instructions: string | null;
  isDefault: boolean;
};

const ADDRESS_LABELS: Record<AddressLabel, string> = {
  [AddressLabel.HOME]: "Home",
  [AddressLabel.WORK]: "Work",
  [AddressLabel.OTHER]: "Other",
};

function OptionsLine({ options }: { options: SelectedOptionSnapshot[] }) {
  if (!options.length) return null;
  return <p className="mt-1 text-xs text-muted-foreground">{options.map((o) => o.optionName).join(" · ")}</p>;
}

function formatAddressLine(a: CheckoutAddressRow) {
  const parts = [
    a.addressLine1,
    a.addressLine2,
    [a.city, a.state, a.postalCode].filter(Boolean).join(", "),
  ].filter(Boolean);
  return parts.join(" · ");
}

type Props = {
  cart: SerializedCart;
  addresses: CheckoutAddressRow[];
  initialCartError: string | null;
};

export function CheckoutPageClient({ cart, addresses, initialCartError }: Props) {
  const router = useRouter();
  const idempotencyKey = useMemo(() => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
    return `chk_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }, []);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH_ON_DELIVERY);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(FulfillmentType.DELIVERY);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(() => {
    const def = addresses.find((a) => a.isDefault);
    return def?.id ?? addresses[0]?.id ?? null;
  });
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);

  useEffect(() => {
    setSelectedAddressId((prev) => {
      if (prev && addresses.some((a) => a.id === prev)) return prev;
      return addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null;
    });
  }, [addresses]);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [newLabel, setNewLabel] = useState<AddressLabel>(AddressLabel.HOME);
  const [newRecipient, setNewRecipient] = useState("");
  const [newLine1, setNewLine1] = useState("");
  const [newLine2, setNewLine2] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newState, setNewState] = useState("");
  const [newPostal, setNewPostal] = useState("");
  const [newInstructions, setNewInstructions] = useState("");
  const [addressFormError, setAddressFormError] = useState<string | null>(null);

  const restaurant = cart.restaurant;

  const lines = useMemo(
    () =>
      cart.items.map((row) => ({
        quantity: row.quantity,
        basePrice: row.menuItem.price,
        selectedOptions: row.selectedOptions,
      })),
    [cart.items]
  );

  const totals = useMemo(
    () => buildCheckoutTotals(lines, restaurant, fulfillmentType),
    [lines, restaurant, fulfillmentType]
  );

  if (!restaurant) {
    return (
      <div className="container max-w-screen-lg px-4 py-16 text-center">
        <p className="text-muted-foreground">Your cart is missing restaurant information.</p>
        <Button className="mt-6" asChild>
          <Link href={ROUTES.cart}>Back to cart</Link>
        </Button>
      </div>
    );
  }

  function submitNewAddress() {
    setAddressFormError(null);
    startTransition(async () => {
      const res = await createCheckoutAddressAction({
        label: newLabel,
        recipientName: newRecipient.trim() || null,
        addressLine1: newLine1,
        addressLine2: newLine2.trim() || null,
        city: newCity,
        state: newState.trim() || null,
        postalCode: newPostal,
        country: "US",
        instructions: newInstructions.trim() || null,
      });
      if (!res.ok) {
        setAddressFormError(res.message);
        return;
      }
      setSelectedAddressId(res.addressId);
      setShowNewAddress(false);
      setNewLine1("");
      setNewLine2("");
      setNewCity("");
      setNewState("");
      setNewPostal("");
      setNewInstructions("");
      setNewRecipient("");
      router.refresh();
    });
  }

  function placeOrder() {
    setOrderError(null);
    startTransition(async () => {
      const res = await placeOrderAction({
        fulfillmentType,
        addressId: fulfillmentType === FulfillmentType.DELIVERY ? selectedAddressId : null,
        paymentMethod,
        idempotencyKey,
      });
      if (!res.ok) {
        setOrderError(res.message);
        return;
      }
      notifyCartChanged();
      router.push(`${ROUTES.orders}/${res.orderId}`);
    });
  }

  const deliveryBlocked =
    fulfillmentType === FulfillmentType.DELIVERY && (!selectedAddressId || addresses.length === 0);

  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href={ROUTES.cart} className="hover:text-foreground">
          Cart
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Checkout</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="mt-1 max-w-2xl text-muted-foreground">
        Pick delivery or pickup, confirm payment, and place once. You&apos;ll land on live order tracking
        immediately after.
      </p>

      {initialCartError ? (
        <div className="mt-6 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {initialCartError}{" "}
          <Link href={ROUTES.cart} className="font-medium underline underline-offset-4">
            Update cart
          </Link>
        </div>
      ) : null}

      {orderError ? (
        <div className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {orderError}
        </div>
      ) : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-10">
          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Fulfillment</h2>
            <p className="mt-1 text-sm text-muted-foreground">How would you like to receive this order?</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setFulfillmentType(FulfillmentType.DELIVERY)}
                className={cn(
                  "flex-1 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  fulfillmentType === FulfillmentType.DELIVERY
                    ? "border-primary bg-accent/50"
                    : "border-input hover:bg-muted/50"
                )}
              >
                Delivery
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {restaurant.freeDelivery ? "Free delivery" : `Fee ${formatUsd(restaurant.deliveryFee)}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType(FulfillmentType.PICKUP)}
                className={cn(
                  "flex-1 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  fulfillmentType === FulfillmentType.PICKUP
                    ? "border-primary bg-accent/50"
                    : "border-input hover:bg-muted/50"
                )}
              >
                Pickup
                <span className="mt-1 block text-xs font-normal text-muted-foreground">No delivery fee</span>
              </button>
            </div>
          </section>

          {fulfillmentType === FulfillmentType.DELIVERY ? (
            <section className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">Delivery address</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Choose a saved address or add a new one.</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => setShowNewAddress((s) => !s)}>
                  {showNewAddress ? "Hide new address" : "Add address"}
                </Button>
              </div>

              {addresses.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {addresses.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedAddressId(a.id)}
                        className={cn(
                          "w-full rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                          selectedAddressId === a.id ? "border-primary bg-accent/40" : "border-input hover:bg-muted/40"
                        )}
                      >
                        <span className="font-medium">{ADDRESS_LABELS[a.label]}</span>
                        {a.recipientName ? (
                          <span className="ml-2 text-muted-foreground">· {a.recipientName}</span>
                        ) : null}
                        <span className="mt-1 block text-muted-foreground">{formatAddressLine(a)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">No saved addresses yet. Add one below.</p>
              )}

              {showNewAddress ? (
                <div className="mt-6 space-y-4 border-t pt-6">
                  <h3 className="font-medium">New address</h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="addr-label">Label</Label>
                      <select
                        id="addr-label"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value as AddressLabel)}
                      >
                        {Object.entries(ADDRESS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addr-recipient">Recipient name (optional)</Label>
                      <Input
                        id="addr-recipient"
                        value={newRecipient}
                        onChange={(e) => setNewRecipient(e.target.value)}
                        placeholder="Name on the buzzer"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="addr-line1">Street address</Label>
                    <Input
                      id="addr-line1"
                      value={newLine1}
                      onChange={(e) => setNewLine1(e.target.value)}
                      placeholder="Line 1"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="addr-line2">Apt / suite (optional)</Label>
                    <Input id="addr-line2" value={newLine2} onChange={(e) => setNewLine2(e.target.value)} />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="addr-city">City</Label>
                      <Input id="addr-city" value={newCity} onChange={(e) => setNewCity(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addr-state">State</Label>
                      <Input id="addr-state" value={newState} onChange={(e) => setNewState(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addr-postal">ZIP</Label>
                      <Input id="addr-postal" value={newPostal} onChange={(e) => setNewPostal(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="addr-notes">Delivery instructions (optional)</Label>
                    <Textarea
                      id="addr-notes"
                      value={newInstructions}
                      onChange={(e) => setNewInstructions(e.target.value)}
                      placeholder="Gate code, building entrance…"
                    />
                  </div>
                  {addressFormError ? <p className="text-sm text-destructive">{addressFormError}</p> : null}
                  <Button type="button" onClick={submitNewAddress} disabled={isPending || !newLine1.trim() || !newCity.trim() || !newPostal.trim()}>
                    Save address
                  </Button>
                </div>
              ) : null}
            </section>
          ) : null}

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Payment</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Card payments use a demo processor (no real charges). Cash on delivery is collected when you receive
              your order.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY)}
                className={cn(
                  "flex-1 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  paymentMethod === PaymentMethod.CASH_ON_DELIVERY
                    ? "border-primary bg-accent/50"
                    : "border-input hover:bg-muted/50"
                )}
              >
                {PAYMENT_METHOD_LABEL[PaymentMethod.CASH_ON_DELIVERY]}
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Pay the courier or restaurant when your order arrives.
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod(PaymentMethod.MOCK_CARD)}
                className={cn(
                  "flex-1 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors",
                  paymentMethod === PaymentMethod.MOCK_CARD
                    ? "border-primary bg-accent/50"
                    : "border-input hover:bg-muted/50"
                )}
              >
                {PAYMENT_METHOD_LABEL[PaymentMethod.MOCK_CARD]}
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Simulated charge — ready to swap for Stripe later.
                </span>
              </button>
            </div>
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Items</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              From{" "}
              <Link href={`/restaurants/${restaurant.slug}`} className="font-medium text-foreground underline-offset-4 hover:underline">
                {restaurant.name}
              </Link>
            </p>
            <ul className="mt-4 space-y-3">
              {cart.items.map((row) => {
                const fallback = row.menuItem.imageFallbackUrl ?? FALLBACK_IMG;
                const unit = unitLineTotal(row.menuItem.price, row.selectedOptions);
                const lineTotal = unit * row.quantity;
                return (
                  <li key={row.id} className="flex gap-4 border-b border-border/60 pb-3 last:border-0 last:pb-0">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <SafeImage src={row.menuItem.imageUrl} fallback={fallback} alt="" fill className="object-cover" sizes="64px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug">
                        {row.quantity}× {row.menuItem.name}
                      </p>
                      <OptionsLine options={row.selectedOptions} />
                      {row.specialInstructions ? (
                        <p className="mt-1 text-xs italic text-muted-foreground">Note: {row.specialInstructions}</p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums">{formatUsd(lineTotal)}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="rounded-xl border bg-card p-5 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums font-medium">{formatUsd(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="tabular-nums font-medium">
                {fulfillmentType === FulfillmentType.PICKUP
                  ? "—"
                  : restaurant.freeDelivery
                    ? "Free"
                    : formatUsd(totals.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Service fee</dt>
              <dd className="tabular-nums font-medium">{formatUsd(totals.serviceFee)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Tax (est.)</dt>
              <dd className="tabular-nums font-medium">{formatUsd(totals.taxTotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatUsd(totals.total)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            {paymentMethod === PaymentMethod.MOCK_CARD
              ? "We’ll run a demo card charge, then create your order in one flow."
              : "We’ll place your order now and mark payment as cash on delivery."}
          </p>
          <Button
            className="mt-6 w-full"
            size="lg"
            disabled={isPending || Boolean(initialCartError) || deliveryBlocked}
            onClick={placeOrder}
          >
            {isPending
              ? paymentMethod === PaymentMethod.MOCK_CARD
                ? "Processing payment…"
                : "Placing order…"
              : paymentMethod === PaymentMethod.MOCK_CARD
                ? "Pay and place order"
                : "Place order"}
          </Button>
          {deliveryBlocked ? (
            <p className="mt-2 text-center text-xs text-destructive">Select or add a delivery address to continue.</p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
