"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { updateRestaurantSettingsAction } from "@/actions/restaurant-settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StaffRestaurantOverview } from "@/lib/data/restaurant-staff";
import { RestaurantStatus } from "@prisma/client";

/** JSON-safe settings snapshot for the client form */
export type RestaurantSettingsInitial = {
  description: string;
  openingHoursSummary: string;
  deliveryFee: string;
  minimumOrder: string | null;
  freeDelivery: boolean;
  promoLabel: string | null;
  promoHeadline: string | null;
  isActive: boolean;
  status: RestaurantStatus;
};
import { cn } from "@/lib/utils";

type Props = {
  restaurants: StaffRestaurantOverview[];
  restaurantId: string;
  restaurantName: string;
  initial: RestaurantSettingsInitial;
  canEditVisibility: boolean;
};

export function RestaurantSettingsForm({
  restaurants,
  restaurantId,
  restaurantName,
  initial,
  canEditVisibility,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [description, setDescription] = useState(initial.description);
  const [hours, setHours] = useState(initial.openingHoursSummary);
  const [deliveryFee, setDeliveryFee] = useState(String(initial.deliveryFee));
  const [minimumOrder, setMinimumOrder] = useState(
    initial.minimumOrder != null ? String(initial.minimumOrder) : ""
  );
  const [freeDelivery, setFreeDelivery] = useState(initial.freeDelivery);
  const [promoLabel, setPromoLabel] = useState(initial.promoLabel ?? "");
  const [promoHeadline, setPromoHeadline] = useState(initial.promoHeadline ?? "");
  const [isActive, setIsActive] = useState(initial.isActive);
  const [status, setStatus] = useState<RestaurantStatus>(initial.status);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const payload = {
        restaurantId,
        description,
        openingHoursSummary: hours,
        deliveryFee,
        minimumOrder: minimumOrder.trim() || null,
        freeDelivery,
        promoLabel,
        promoHeadline,
        ...(canEditVisibility ? { isActive, status } : {}),
      };
      const res = await updateRestaurantSettingsAction(payload);
      if (!res.ok) setMessage({ ok: false, text: res.message });
      else {
        setMessage({ ok: true, text: "Settings saved. Your storefront and fees update immediately." });
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Storefront & fees</h2>
          <p className="mt-1 text-sm text-muted-foreground">{restaurantName}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant={initial.isActive ? "secondary" : "outline"}>
              {initial.isActive ? "Listing on" : "Listing off"}
            </Badge>
            <Badge variant="outline" className="text-xs font-normal">
              {initial.status === RestaurantStatus.ACTIVE ? "Status: Active" : `Status: ${initial.status}`}
            </Badge>
          </div>
        </div>
        {restaurants.length > 1 ? (
          <div className="flex flex-col gap-1 sm:items-end">
            <Label htmlFor="settings-restaurant" className="text-xs text-muted-foreground">
              Location
            </Label>
            <select
              id="settings-restaurant"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm shadow-sm"
              value={restaurantId}
              onChange={(e) => {
                router.push(`/restaurant/settings?r=${encodeURIComponent(e.target.value)}`);
              }}
            >
              {restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {message ? (
        <p
          className={cn(
            "rounded-md border px-3 py-2 text-sm",
            message.ok
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          )}
          role="status"
        >
          {message.text}
        </p>
      ) : null}

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold">Guest-facing copy</h3>
        <div className="space-y-2">
          <Label htmlFor="desc">Description</Label>
          <Textarea
            id="desc"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="hours">Hours summary</Label>
          <Input
            id="hours"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            placeholder="Mon–Sun 11am–10pm"
            required
          />
          <p className="text-xs text-muted-foreground">Shown on your restaurant page header.</p>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold">Delivery pricing</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fee">Delivery fee (USD)</Label>
            <Input
              id="fee"
              inputMode="decimal"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="min">Minimum order (optional)</Label>
            <Input
              id="min"
              inputMode="decimal"
              value={minimumOrder}
              onChange={(e) => setMinimumOrder(e.target.value)}
              placeholder="Leave blank for none"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="rounded border-input"
            checked={freeDelivery}
            onChange={(e) => setFreeDelivery(e.target.checked)}
          />
          Free delivery (fee waived at checkout)
        </label>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold">Promotions</h3>
        <div className="space-y-2">
          <Label htmlFor="promo-label">Promo badge (short)</Label>
          <Input
            id="promo-label"
            value={promoLabel}
            onChange={(e) => setPromoLabel(e.target.value)}
            placeholder="e.g. Free delivery"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="promo-headline">Promo headline (longer)</Label>
          <Input
            id="promo-headline"
            value={promoHeadline}
            onChange={(e) => setPromoHeadline(e.target.value)}
            placeholder="Shown on offers and detail pages when set"
          />
        </div>
      </section>

      {canEditVisibility ? (
        <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold">Listing visibility</h3>
          <p className="text-sm text-muted-foreground">
            Owners and managers can pause the storefront. Admin may still override suspended accounts.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="rounded border-input"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            Show in marketplace (is active)
          </label>
          <div className="space-y-2">
            <Label htmlFor="status">Restaurant status</Label>
            <select
              id="status"
              className="flex h-10 max-w-xs rounded-md border border-input bg-background px-3 text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as RestaurantStatus)}
            >
              <option value={RestaurantStatus.ACTIVE}>Active</option>
              <option value={RestaurantStatus.INACTIVE}>Inactive</option>
            </select>
          </div>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ask an owner or manager to change listing visibility or restaurant status.
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
