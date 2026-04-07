import Link from "next/link";
import { Tag } from "lucide-react";

import { SafeImage } from "@/components/restaurants/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import type { RestaurantPromoListRow } from "@/lib/data/popular-items";
import { formatRating } from "@/lib/format";

const FALLBACK =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80";

export function HomePromoBanners({ promos }: { promos: RestaurantPromoListRow[] }) {
  if (!promos.length) return null;

  return (
    <section className="border-b bg-muted/15 py-10 md:py-14">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Offers near you</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Deals & promos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Free delivery, lunch specials, and limited-time perks from local spots.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.offers}>View all offers</Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.slice(0, 6).map((p) => (
            <Link
              key={p.id}
              href={`${ROUTES.restaurants}/${p.slug}`}
              className="group flex gap-4 overflow-hidden rounded-2xl border bg-card p-3 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                <SafeImage
                  src={p.bannerImageUrl}
                  fallback={p.imageFallbackUrl ?? FALLBACK}
                  alt=""
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                  sizes="112px"
                />
              </div>
              <div className="min-w-0 flex-1 py-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Tag className="h-3 w-3" />
                    {p.promoLabel ?? (p.freeDelivery ? "Free delivery" : "Special")}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatRating(p.rating)} ★</span>
                </div>
                <p className="mt-1 font-semibold leading-tight group-hover:text-primary">{p.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.city}</p>
                {p.promoHeadline ? (
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{p.promoHeadline}</p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
