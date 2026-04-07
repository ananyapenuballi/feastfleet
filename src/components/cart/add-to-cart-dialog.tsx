"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { addToCartAction } from "@/actions/cart";
import { buildSnapshotsFromSelection } from "@/lib/cart/validate-options";
import type { OptionGroupForValidation } from "@/lib/cart/validate-options";
import { notifyCartChanged } from "@/lib/cart/cart-events";
import { unitLineTotal } from "@/lib/cart/pricing";
import { formatUsd } from "@/lib/format";
import type { MenuItemCardData } from "@/components/restaurants/menu-item-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ClientOptionGroup } from "@/types/menu-cart";
import { useGuestCartStore } from "@/store/guest-cart-store";

export type CartRestaurantContext = {
  id: string;
  name: string;
  slug: string;
  deliveryFee: string;
  freeDelivery: boolean;
};

export type AddToCartMenuItem = MenuItemCardData & {
  slug: string;
  isAvailable: boolean;
  optionGroups: ClientOptionGroup[];
};

function toValidationGroups(groups: ClientOptionGroup[]): OptionGroupForValidation[] {
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    isRequired: g.isRequired,
    minChoices: g.minChoices,
    maxChoices: g.maxChoices,
    options: g.options.map((o) => ({
      id: o.id,
      name: o.name,
      priceModifier: o.priceModifier,
      isAvailable: o.isAvailable,
    })),
  }));
}

function defaultSelection(groups: ClientOptionGroup[]): Record<string, string[]> {
  const rec: Record<string, string[]> = {};
  for (const g of groups) {
    const defs = g.options.filter((o) => o.isDefault && o.isAvailable).map((o) => o.id);
    if (!defs.length) continue;
    rec[g.id] = g.maxChoices <= 1 ? [defs[0]!] : defs.slice(0, g.maxChoices);
  }
  return rec;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurant: CartRestaurantContext;
  item: AddToCartMenuItem;
};

export function AddToCartDialog({ open, onOpenChange, restaurant, item }: Props) {
  const router = useRouter();
  const { status, data: session } = useSession();
  const signedInUserId = session?.user?.id;
  const addGuestLine = useGuestCartStore((s) => s.addLine);
  const [qty, setQty] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [selection, setSelection] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const validationGroups = useMemo(() => toValidationGroups(item.optionGroups), [item.optionGroups]);

  useEffect(() => {
    if (!open) return;
    setQty(1);
    setSpecialInstructions("");
    setSelection(defaultSelection(item.optionGroups));
    setError(null);
    setReplaceOpen(false);
  }, [open, item.id, item.optionGroups]);

  const builtPreview = useMemo(
    () => buildSnapshotsFromSelection(validationGroups, selection),
    [validationGroups, selection]
  );

  const unitTotal =
    builtPreview.ok ? unitLineTotal(item.price, builtPreview.snapshots) : Number(item.price || 0);
  const linePreviewTotal = unitTotal * qty;

  function toggleOption(g: ClientOptionGroup, optionId: string) {
    setSelection((prev) => {
      const cur = prev[g.id] ?? [];
      const single = g.maxChoices <= 1;
      if (single) {
        return { ...prev, [g.id]: cur.includes(optionId) ? [] : [optionId] };
      }
      if (cur.includes(optionId)) {
        return { ...prev, [g.id]: cur.filter((id) => id !== optionId) };
      }
      if (cur.length >= g.maxChoices) {
        return { ...prev, [g.id]: [...cur.slice(1), optionId] };
      }
      return { ...prev, [g.id]: [...cur, optionId] };
    });
  }

  function submit(replaceExistingRestaurant: boolean) {
    setError(null);

    const built = buildSnapshotsFromSelection(validationGroups, selection);
    if (!built.ok) {
      setError(built.message);
      return;
    }

    const snapshots = built.snapshots;
    const q = Math.min(99, Math.max(1, Math.floor(qty)));

    if (status !== "authenticated" || !signedInUserId) {
      const res = addGuestLine({
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantSlug: restaurant.slug,
        deliveryFee: restaurant.deliveryFee,
        freeDelivery: restaurant.freeDelivery,
        menuItemId: item.id,
        menuItemName: item.name,
        menuItemSlug: item.slug,
        basePrice: String(item.price),
        imageUrl: item.imageUrl,
        imageFallbackUrl: item.imageFallbackUrl,
        isAvailable: item.isAvailable,
        quantity: q,
        specialInstructions,
        optionGroups: validationGroups,
        selection,
        replaceExistingRestaurant,
      });

      if (!res.ok) {
        if ("code" in res && res.code === "CROSS_RESTAURANT") {
          setReplaceOpen(true);
          return;
        }
        setError("message" in res ? res.message : "Could not add to cart.");
        return;
      }

      notifyCartChanged();
      onOpenChange(false);
      return;
    }

    startTransition(async () => {
      const res = await addToCartAction({
        menuItemId: item.id,
        quantity: q,
        specialInstructions,
        selectedOptions: snapshots,
        replaceExistingRestaurant,
      });

      if (!res.ok) {
        if ("code" in res && res.code === "CROSS_RESTAURANT") {
          setReplaceOpen(true);
          return;
        }
        setError("message" in res ? res.message : "Could not add to cart.");
        return;
      }

      notifyCartChanged();
      router.refresh();
      onOpenChange(false);
    });
  }

  return (
    <>
      <Dialog open={replaceOpen} onOpenChange={setReplaceOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Replace your cart?</DialogTitle>
            <DialogDescription>
              Your cart has items from another restaurant. Adding this item will clear the current cart and start a new
              one for {restaurant.name}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setReplaceOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setReplaceOpen(false);
                submit(true);
              }}
            >
              Replace cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[min(90vh,720px)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add to cart</DialogTitle>
            <DialogDescription className="line-clamp-2">{item.name}</DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            {item.optionGroups.map((g) => (
              <fieldset key={g.id} className="space-y-2">
                <legend className="text-sm font-medium">
                  {g.name}
                  {g.isRequired || g.minChoices > 0 ? (
                    <span className="ml-1 font-normal text-muted-foreground">(required)</span>
                  ) : (
                    <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
                  )}
                </legend>
                <div className="flex flex-col gap-2">
                  {g.options.map((opt) => {
                    const picked = selection[g.id] ?? [];
                    const active = picked.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!opt.isAvailable}
                        onClick={() => toggleOption(g, opt.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                          active ? "border-primary bg-accent/40" : "border-input hover:bg-muted/60",
                          !opt.isAvailable && "cursor-not-allowed opacity-50"
                        )}
                      >
                        <span>{opt.name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {Number(opt.priceModifier) > 0 ? `+${formatUsd(opt.priceModifier)}` : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {g.maxChoices > 1 ? (
                  <p className="text-xs text-muted-foreground">Choose up to {g.maxChoices}.</p>
                ) : null}
              </fieldset>
            ))}

            <div className="space-y-2">
              <Label htmlFor="cart-qty">Quantity</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </Button>
                <Input
                  id="cart-qty"
                  inputMode="numeric"
                  className="w-16 text-center tabular-nums"
                  value={qty}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) setQty(Math.min(99, Math.max(1, Math.floor(n))));
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                >
                  +
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cart-notes">Special instructions</Label>
              <Textarea
                id="cart-notes"
                placeholder="Allergies, spice level, utensils…"
                maxLength={500}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
              />
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            {!signedInUserId ? (
              <p className="rounded-md border border-dashed bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                You can build a cart while browsing. Sign in before checkout to save it to your account.
              </p>
            ) : null}

            <div className="flex items-center justify-between border-t pt-4 text-sm">
              <span className="text-muted-foreground">Line total</span>
              <span className="text-base font-semibold tabular-nums">{formatUsd(linePreviewTotal)}</span>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!item.isAvailable || isPending || (status === "loading" && !signedInUserId)}
              onClick={() => submit(false)}
            >
              {isPending ? "Adding…" : "Add to cart"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
