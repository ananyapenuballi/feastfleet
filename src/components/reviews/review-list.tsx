import { StarRatingDisplay } from "@/components/reviews/star-rating-display";
import type { RestaurantReviewRow } from "@/lib/data/reviews";

export function RestaurantReviewList({ reviews }: { reviews: RestaurantReviewRow[] }) {
  if (!reviews.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No reviews yet. Complete a delivery or pickup to be the first to leave one.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {reviews.map((rev) => (
        <li key={rev.id} className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{rev.user.name}</p>
            <StarRatingDisplay rating={rev.rating} />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{rev.createdAt.toLocaleDateString()}</p>
          {rev.comment ? <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{rev.comment}</p> : null}
        </li>
      ))}
    </ul>
  );
}
