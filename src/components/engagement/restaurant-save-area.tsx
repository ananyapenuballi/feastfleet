"use client";

import Link from "next/link";

import { FavoriteRestaurantButton } from "@/components/engagement/favorite-restaurant-button";
import { Button } from "@/components/ui/button";

type Props = {
  isCustomer: boolean;
  loginHref: string;
  restaurantId: string;
  initialFavorited: boolean;
};

export function RestaurantSaveArea({ isCustomer, loginHref, restaurantId, initialFavorited }: Props) {
  if (!isCustomer) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link href={loginHref}>Sign in to save</Link>
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <FavoriteRestaurantButton restaurantId={restaurantId} initialFavorited={initialFavorited} />
      <span className="text-sm text-muted-foreground">Save</span>
    </div>
  );
}
