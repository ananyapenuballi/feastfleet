import Link from "next/link";
import { MapPin, Star, Timer } from "lucide-react";

import { FavoriteRestaurantButton } from "@/components/engagement/favorite-restaurant-button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/restaurants/safe-image";
import type { RestaurantListCard } from "@/lib/data/restaurants";
import { formatDeliveryWindow, formatRating, formatUsd } from "@/lib/format";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

type Props = {
  restaurant: RestaurantListCard;
  className?: string;
  /** When set, customer is signed in — show heart */
  favoriteIds?: Set<string> | null;
};

export function RestaurantCard({ restaurant: r, className, favoriteIds }: Props) {
  const href = `${ROUTES.restaurants}/${r.slug}`;
  const bannerFallback = r.imageFallbackUrl ?? FALLBACK_IMG;
  const logoFallback = r.imageFallbackUrl ?? FALLBACK_IMG;
  const showFavorite = favoriteIds != null;
  const favorited = favoriteIds?.has(r.id) ?? false;

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-shadow hover:shadow-md",
        className
      )}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        <Link href={href} className="absolute inset-0 z-0 block">
          <SafeImage
            src={r.bannerImageUrl}
            fallback={bannerFallback}
            alt=""
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 z-[5] flex max-w-[calc(100%-3.5rem)] flex-wrap gap-1.5">
          {r.featured ? <Badge variant="default">Featured</Badge> : null}
          {r.freeDelivery ? <Badge variant="success">Free delivery</Badge> : null}
          {r.promoLabel ? (
            <Badge variant="secondary" className="bg-amber-500/15 text-amber-950 dark:text-amber-100">
              {r.promoLabel}
            </Badge>
          ) : null}
        </div>
        {showFavorite ? (
          <div className="absolute right-3 top-3 z-10">
            <FavoriteRestaurantButton restaurantId={r.id} initialFavorited={favorited} compact />
          </div>
        ) : null}
        <div className="pointer-events-none absolute -bottom-5 left-4 z-[5] h-14 w-14 overflow-hidden rounded-xl border-4 border-card bg-card shadow-sm">
          <SafeImage
            src={r.logoImageUrl}
            fallback={logoFallback}
            alt=""
            width={56}
            height={56}
            className="h-full w-full object-cover"
          />
        </div>
      </div>
      <Link href={href} className="flex flex-1 flex-col p-4 pt-8">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold leading-tight tracking-tight group-hover:text-primary">{r.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{r.cuisine}</p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 rounded-md bg-muted px-2 py-0.5 text-sm font-medium">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" aria-hidden />
            {formatRating(r.rating)}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Timer className="h-3.5 w-3.5" />
            {formatDeliveryWindow(r.deliveryTimeMin, r.deliveryTimeMax)}
          </span>
          <span>{formatUsd(r.deliveryFee)} delivery</span>
          {r.reviewCount > 0 ? <span>({r.reviewCount} reviews)</span> : null}
        </div>
        <div className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          {r.city}
        </div>
      </Link>
    </div>
  );
}
