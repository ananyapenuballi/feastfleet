import type { Metadata } from "next";
import Link from "next/link";
import { Tag } from "lucide-react";

import { SafeImage } from "@/components/restaurants/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { listRestaurantsWithPromos } from "@/lib/data/popular-items";
import { formatRating } from "@/lib/format";

export const metadata: Metadata = {
  title: "Offers",
  description: "Promotions and deals from local restaurants.",
};

const FALLBACK =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80";

export default async function OffersPage() {
  const promos = await listRestaurantsWithPromos(40);

  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6 md:py-14">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Offers</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Highlighted promos from FeastFleet partners — no coupon codes to clip; details are shown on each restaurant.
      </p>

      {!promos.length ? (
        <div className="mt-12 rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center">
          <p className="text-muted-foreground">No active offers in the database right now.</p>
          <Button className="mt-6" asChild>
            <Link href={ROUTES.restaurants}>Browse restaurants</Link>
          </Button>
        </div>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.map((p) => (
            <li key={p.id}>
              <Link
                href={`${ROUTES.restaurants}/${p.slug}`}
                className="group flex gap-4 overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative h-28 w-32 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <SafeImage
                    src={p.bannerImageUrl}
                    fallback={p.imageFallbackUrl ?? FALLBACK}
                    alt=""
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                    sizes="128px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Badge variant="secondary" className="gap-1">
                    <Tag className="h-3 w-3" />
                    {p.promoLabel ?? (p.freeDelivery ? "Free delivery" : "Special")}
                  </Badge>
                  <p className="mt-2 font-semibold group-hover:text-primary">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.city} · {p.cuisine} · {formatRating(p.rating)} ★
                  </p>
                  {p.promoHeadline ? (
                    <p className="mt-2 text-sm text-muted-foreground leading-snug">{p.promoHeadline}</p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
