"use client";

import { useEffect, useState, useTransition } from "react";
import { Heart } from "lucide-react";

import { toggleFavoriteRestaurantAction } from "@/actions/favorites";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  restaurantId: string;
  initialFavorited: boolean;
  /** Smaller hit target on dense cards */
  compact?: boolean;
};

export function FavoriteRestaurantButton({ restaurantId, initialFavorited, compact }: Props) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setFavorited(initialFavorited);
  }, [initialFavorited]);

  function toggle() {
    startTransition(async () => {
      const res = await toggleFavoriteRestaurantAction(restaurantId);
      if (res.ok) setFavorited(res.favorited);
    });
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      className={cn(
        "shrink-0 rounded-full border border-border/80 bg-background/90 shadow-md backdrop-blur-sm hover:bg-background",
        compact ? "h-8 w-8" : "h-9 w-9"
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      disabled={isPending}
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
    >
      <Heart
        className={cn(compact ? "h-3.5 w-3.5" : "h-4 w-4", favorited && "fill-red-500 text-red-500")}
      />
    </Button>
  );
}
