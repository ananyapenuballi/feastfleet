import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SafeImage } from "@/components/restaurants/safe-image";
import { Button } from "@/components/ui/button";
import type { PopularMenuItemCard } from "@/lib/data/popular-items";
import { ROUTES } from "@/lib/constants";
import { formatUsd } from "@/lib/format";

const FALLBACK =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";

export function PopularItemsSection({ items }: { items: PopularMenuItemCard[] }) {
  if (!items.length) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Popular picks</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Bestselling dishes from top-rated kitchens — refreshed from live menus.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.restaurants}>
              Browse restaurants
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`${ROUTES.restaurants}/${item.restaurant.slug}`}
              className="group flex gap-3 overflow-hidden rounded-xl border bg-card p-3 text-left shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <SafeImage
                  src={item.imageUrl}
                  fallback={item.imageFallbackUrl ?? FALLBACK}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-muted-foreground">{item.restaurant.name}</p>
                <p className="mt-0.5 line-clamp-2 font-medium leading-snug group-hover:text-primary">{item.name}</p>
                <p className="mt-1 text-sm font-semibold tabular-nums">{formatUsd(item.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
