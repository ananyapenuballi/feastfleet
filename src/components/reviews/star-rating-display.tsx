import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  rating: number;
  className?: string;
  /** Max stars shown (default 5) */
  max?: number;
  size?: "sm" | "md";
};

export function StarRatingDisplay({ rating, className, max = 5, size = "sm" }: Props) {
  const r = Math.min(max, Math.max(0, rating));
  const iconClass = size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${r} out of ${max} stars`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < Math.round(r);
        return (
          <Star
            key={i}
            className={cn(iconClass, filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35")}
            aria-hidden
          />
        );
      })}
    </div>
  );
}
