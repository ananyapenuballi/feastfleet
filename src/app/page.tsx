import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import { getServerSession } from "next-auth";
import { UserRole } from "@prisma/client";

import { HomeHeroCtas } from "@/components/home/home-hero-ctas";
import { HomePromoBanners } from "@/components/home/home-promo-banners";
import { PopularItemsSection } from "@/components/home/popular-items-section";
import {
  CuisineChips,
  FeaturedSection,
  TopRatedSection,
  YourFavoritesSection,
} from "@/components/home/restaurant-sections";
import { authOptions } from "@/lib/auth/options";
import { APP_TAGLINE } from "@/lib/constants";
import { getFavoriteRestaurantIdsForUser, listFavoriteRestaurantsForUser } from "@/lib/data/favorites";
import { getPopularMenuItemsForHome, listRestaurantsWithPromos } from "@/lib/data/popular-items";
import { getDistinctCuisines, getFeaturedRestaurants, getTopRatedRestaurants } from "@/lib/data/restaurants";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const customerId = session?.user?.id;
  const isCustomer = session?.user?.role === UserRole.CUSTOMER && Boolean(customerId);

  const favoritePromise =
    isCustomer && customerId
      ? (async () => {
          const [ids, list] = await Promise.all([
            getFavoriteRestaurantIdsForUser(customerId),
            listFavoriteRestaurantsForUser(customerId, 6),
          ]);
          return { ids, list };
        })()
      : Promise.resolve({ ids: null as Set<string> | null, list: [] as Awaited<ReturnType<typeof listFavoriteRestaurantsForUser>> });

  const [
    featured,
    topRated,
    cuisines,
    promos,
    popularItems,
    favoritesData,
  ] = await Promise.all([
    getFeaturedRestaurants(6),
    getTopRatedRestaurants(8),
    getDistinctCuisines(),
    listRestaurantsWithPromos(12),
    getPopularMenuItemsForHome(12),
    favoritePromise,
  ]);

  const favoriteIds = isCustomer ? favoritesData.ids : null;

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-accent/40 via-background to-background">
        <div className="container max-w-screen-2xl px-4 py-16 md:px-6 md:py-24 lg:py-28">
          <div className="mx-auto max-w-3xl space-y-6 text-center">
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Bay Area favorites — order, track, and pay in one place
            </p>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Your city&apos;s best food,{" "}
              <span className="text-primary">one premium app</span>
            </h1>
            <p className="mx-auto max-w-xl text-pretty text-lg text-muted-foreground md:text-xl">{APP_TAGLINE}</p>
            <HomeHeroCtas />
          </div>
        </div>
      </section>

      <HomePromoBanners promos={promos} />

      {isCustomer ? (
        <YourFavoritesSection restaurants={favoritesData.list} favoriteIds={favoriteIds} />
      ) : null}

      <CuisineChips cuisines={cuisines} />

      <PopularItemsSection items={popularItems} />

      <FeaturedSection restaurants={featured} favoriteIds={favoriteIds} />

      <TopRatedSection restaurants={topRated} favoriteIds={favoriteIds} />

      <section className="container max-w-screen-2xl px-4 py-16 md:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-8 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Clock className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Reliable ETAs</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Delivery windows on every card come straight from each restaurant&apos;s profile.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-8 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Secure checkout</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Cash on delivery or card (demo) with clear totals — same flow you use at checkout.
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-8 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Reviews & saves</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Rate orders after delivery and heart restaurants to find them faster next time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
