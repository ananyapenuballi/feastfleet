import type { Metadata } from "next";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { UserRole } from "@prisma/client";

import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { RestaurantDiscoveryForm } from "@/components/restaurants/restaurant-discovery-form";
import { RestaurantListEmpty } from "@/components/restaurants/restaurant-list-empty";
import { RestaurantsResultsSkeleton } from "@/components/restaurants/restaurants-results-skeleton";
import { authOptions } from "@/lib/auth/options";
import { getFavoriteRestaurantIdsForUser } from "@/lib/data/favorites";
import {
  getDistinctCuisines,
  listRestaurantsForDiscovery,
  parseSortParam,
} from "@/lib/data/restaurants";

export const metadata: Metadata = {
  title: "Restaurants",
  description: "Browse restaurants near you.",
};

type PageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

async function RestaurantGrid({ searchParams }: PageProps) {
  const q = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const cuisine = typeof searchParams.cuisine === "string" ? searchParams.cuisine : undefined;
  const sort = typeof searchParams.sort === "string" ? searchParams.sort : undefined;

  const [restaurants, session] = await Promise.all([
    listRestaurantsForDiscovery({ q, cuisine, sort }),
    getServerSession(authOptions),
  ]);
  const customerId = session?.user?.id;
  const favoriteIds =
    session?.user?.role === UserRole.CUSTOMER && customerId
      ? await getFavoriteRestaurantIdsForUser(customerId)
      : null;

  const hasFilters = Boolean(q?.trim() || cuisine?.trim() || (sort && sort !== "recommended"));

  if (!restaurants.length) {
    return <RestaurantListEmpty hasFilters={hasFilters} />;
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        {restaurants.length} restaurant{restaurants.length === 1 ? "" : "s"} found
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {restaurants.map((r) => (
          <RestaurantCard key={r.id} restaurant={r} favoriteIds={favoriteIds} />
        ))}
      </div>
    </>
  );
}

export default async function RestaurantsPage(props: PageProps) {
  const { searchParams } = props;
  const cuisines = await getDistinctCuisines();
  const q = typeof searchParams.q === "string" ? searchParams.q : "";
  const cuisine = typeof searchParams.cuisine === "string" ? searchParams.cuisine : "";
  const sortRaw = typeof searchParams.sort === "string" ? searchParams.sort : undefined;

  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6 md:py-14">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Restaurants</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Bay Area spots with clear ETAs and fees. Search, filter by cuisine, or change sort — results update
        instantly.
      </p>
      <RestaurantDiscoveryForm
        cuisines={cuisines}
        defaultQ={q}
        defaultCuisine={cuisine}
        defaultSort={parseSortParam(sortRaw)}
      />
      <Suspense fallback={<RestaurantsResultsSkeleton />}>
        <RestaurantGrid {...props} />
      </Suspense>
    </div>
  );
}
