import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { Heart } from "lucide-react";

import { RestaurantCard } from "@/components/restaurants/restaurant-card";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getFavoriteRestaurantIdsForUser, listFavoriteRestaurantsForUser } from "@/lib/data/favorites";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Restaurants you've saved.",
};

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(`${ROUTES.login}?callbackUrl=${encodeURIComponent(ROUTES.favorites)}`);
  }
  if (session.user.role !== UserRole.CUSTOMER) {
    redirect(ROUTES.home);
  }

  const [favoriteIds, restaurants] = await Promise.all([
    getFavoriteRestaurantIdsForUser(session.user.id),
    listFavoriteRestaurantsForUser(session.user.id),
  ]);

  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6 md:py-14">
      <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Favorites</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Restaurants you&apos;ve saved — tap the heart on any listing to add or remove.
      </p>

      {!restaurants.length ? (
        <div className="mt-12 flex flex-col items-center rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <Heart className="h-7 w-7 text-muted-foreground" aria-hidden />
          </div>
          <p className="mt-6 font-medium">No saved restaurants yet</p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Browse spots you love and tap the heart on the card or restaurant page. They&apos;ll show up here for
            quick access.
          </p>
          <Button className="mt-8" asChild>
            <Link href={ROUTES.restaurants}>Explore restaurants</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} favoriteIds={favoriteIds} />
          ))}
        </div>
      )}
    </div>
  );
}
