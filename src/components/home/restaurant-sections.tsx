import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { Button } from "@/components/ui/button";
import type { RestaurantListCard } from "@/lib/data/restaurants";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function CuisineChips({ cuisines }: { cuisines: string[] }) {
  if (!cuisines.length) return null;
  return (
    <section className="border-b bg-muted/20 py-10 md:py-12">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <h2 className="text-lg font-semibold tracking-tight">Browse by cuisine</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {cuisines.map((c) => (
            <Link
              key={c}
              href={`${ROUTES.restaurants}?cuisine=${encodeURIComponent(c)}`}
              className={cn(
                "rounded-full border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm",
                "transition-colors hover:border-primary hover:text-primary"
              )}
            >
              {c}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function YourFavoritesSection({
  restaurants,
  favoriteIds,
}: {
  restaurants: RestaurantListCard[];
  favoriteIds: Set<string> | null;
}) {
  if (!restaurants.length) return null;
  return (
    <section className="border-b bg-primary/[0.04] py-12 md:py-16">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Your favorites</h2>
            <p className="mt-1 text-sm text-muted-foreground">Restaurants you&apos;ve saved — quick reordering.</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.favorites}>Manage favorites</Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} favoriteIds={favoriteIds} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedSection({
  restaurants,
  favoriteIds,
}: {
  restaurants: RestaurantListCard[];
  favoriteIds?: Set<string> | null;
}) {
  return (
    <section className="py-12 md:py-16">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Featured restaurants</h2>
            <p className="mt-1 text-sm text-muted-foreground">Hand-picked spots on FeastFleet right now.</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={ROUTES.restaurants}>
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {restaurants.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed bg-muted/20 px-6 py-10 text-center">
            <p className="text-sm text-muted-foreground">
              No restaurants are marked featured in the database yet. Open the full list to see every seeded spot.
            </p>
            <Button className="mt-4" asChild>
              <Link href={ROUTES.restaurants}>Browse all restaurants</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} favoriteIds={favoriteIds} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function TopRatedSection({
  restaurants,
  favoriteIds,
}: {
  restaurants: RestaurantListCard[];
  favoriteIds?: Set<string> | null;
}) {
  if (!restaurants.length) return null;
  return (
    <section className="border-t bg-muted/10 py-12 md:py-16">
      <div className="container max-w-screen-2xl px-4 md:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Top rated near you</h2>
            <p className="mt-1 text-sm text-muted-foreground">Sorted by rating and review volume from live seed data.</p>
          </div>
        </div>
        <div className="mt-8 flex gap-4 overflow-x-auto pb-2 pt-1 [scrollbar-gutter:stable] snap-x snap-mandatory md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4">
          {restaurants.map((r) => (
            <div key={r.id} className="w-[min(100%,280px)] shrink-0 snap-start md:w-auto">
              <RestaurantCard restaurant={r} favoriteIds={favoriteIds} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
