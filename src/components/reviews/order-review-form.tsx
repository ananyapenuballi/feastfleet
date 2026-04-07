"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Star } from "lucide-react";

import { submitOrderReviewAction } from "@/actions/reviews";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Props = {
  orderId: string;
  restaurantName: string;
};

export function OrderReviewForm({ orderId, restaurantName }: Props) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const res = await submitOrderReviewAction({
        orderId,
        rating,
        comment: comment.trim() || null,
      });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/[0.03] p-5">
      <h3 className="font-semibold">Rate {restaurantName}</h3>
      <p className="mt-1 text-sm text-muted-foreground">Your order is complete — tell others how it went.</p>
      <div className="mt-4">
        <Label className="text-muted-foreground">Rating</Label>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className="rounded-md p-1 transition-colors hover:bg-muted"
              aria-label={`${n} stars`}
            >
              <Star
                className={cn(
                  "h-8 w-8",
                  n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35"
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <Label htmlFor="review-comment" className="text-muted-foreground">
          Comment (optional)
        </Label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Food quality, packaging, timing…"
          className="mt-2 min-h-[88px] resize-y"
          maxLength={2000}
        />
      </div>
      {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      <Button className="mt-4" disabled={isPending} onClick={submit}>
        {isPending ? "Submitting…" : "Submit review"}
      </Button>
    </div>
  );
}
