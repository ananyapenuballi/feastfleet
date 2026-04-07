import { Check, Circle, CircleDot } from "lucide-react";

import { cn } from "@/lib/utils";
import type { OrderTimelineStep } from "@/lib/order/order-timeline";

type Props = {
  steps: OrderTimelineStep[];
  className?: string;
  /** Slightly denser variant for admin / restaurant sidebars */
  compact?: boolean;
};

export function OrderTrackingTimeline({ steps, className, compact }: Props) {
  if (!steps.length) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        No timeline available for this order.
      </p>
    );
  }

  return (
    <ol className={cn("relative space-y-0", className)} aria-label="Order progress">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const lineComplete = step.state === "complete" || (step.state === "current" && step.id === "delivered");

        return (
          <li key={step.id} className="relative flex gap-3 pb-8 last:pb-0">
            {!isLast ? (
              <span
                className={cn(
                  "absolute left-[11px] top-7 h-[calc(100%-0.5rem)] w-px bg-border",
                  lineComplete && "bg-primary/50"
                )}
                aria-hidden
              />
            ) : null}
            <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center">
              {step.state === "complete" ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                </span>
              ) : step.state === "current" ? (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary bg-background shadow-[0_0_0_4px_hsl(var(--background))]">
                  <CircleDot className="h-4 w-4 text-primary" aria-hidden />
                </span>
              ) : (
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-muted-foreground/30 bg-muted/40">
                  <Circle className="h-3 w-3 text-muted-foreground" aria-hidden />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <p
                className={cn(
                  "font-medium leading-tight",
                  step.state === "current" && "text-foreground",
                  step.state === "complete" && "text-foreground",
                  step.state === "upcoming" && "text-muted-foreground"
                )}
              >
                {step.title}
              </p>
              {step.description && !compact ? (
                <p
                  className={cn(
                    "mt-1 text-sm",
                    step.state === "upcoming" ? "text-muted-foreground/80" : "text-muted-foreground"
                  )}
                >
                  {step.description}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
