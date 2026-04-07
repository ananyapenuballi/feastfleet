import type { ReactNode } from "react";
import { Flame, Leaf, Sparkles, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/restaurants/safe-image";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";

export type MenuItemCardData = {
  id: string;
  name: string;
  description: string;
  price: unknown;
  imageUrl: string;
  imageFallbackUrl: string | null;
  isVegetarian: boolean;
  isBestseller: boolean;
  isNew: boolean;
  spiceLevel: number | null;
  /** When false, item is shown as unavailable (e.g. stale client state). */
  isAvailable?: boolean;
};

type Props = {
  item: MenuItemCardData;
  className?: string;
  footer?: ReactNode;
};

export function MenuItemCard({ item, className, footer }: Props) {
  const fallback = item.imageFallbackUrl ?? FALLBACK_IMG;
  const available = item.isAvailable !== false;

  return (
    <div
      className={cn(
        "flex gap-4 rounded-xl border bg-card p-3 shadow-sm transition-shadow hover:shadow-md sm:p-4",
        !available && "opacity-75",
        className
      )}
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:h-28 sm:w-28">
        <SafeImage
          src={item.imageUrl}
          fallback={fallback}
          alt=""
          fill
          className="object-cover"
          sizes="112px"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.isBestseller ? (
            <Badge variant="default" className="gap-0.5 px-1.5">
              <Star className="h-3 w-3" />
              Bestseller
            </Badge>
          ) : null}
          {item.isNew ? (
            <Badge variant="secondary" className="gap-0.5 px-1.5">
              <Sparkles className="h-3 w-3" />
              New
            </Badge>
          ) : null}
          {item.isVegetarian ? (
            <Badge variant="success" className="gap-0.5 px-1.5">
              <Leaf className="h-3 w-3" />
              Veg
            </Badge>
          ) : null}
          {item.spiceLevel != null && item.spiceLevel > 0 ? (
            <Badge variant="outline" className="gap-0.5 px-1.5">
              <Flame className="h-3 w-3" />
              Spice {item.spiceLevel}/3
            </Badge>
          ) : null}
          {!available ? (
            <Badge variant="secondary" className="px-1.5">
              Unavailable
            </Badge>
          ) : null}
        </div>
        <h4 className="mt-1 font-semibold leading-snug">{item.name}</h4>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <p className="mt-2 text-sm font-semibold text-foreground">{formatUsd(item.price)}</p>
        {footer ? <div className="mt-3">{footer}</div> : null}
      </div>
    </div>
  );
}
