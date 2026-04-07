import { DeliveryRouteMap } from "@/components/tracking/delivery-route-map";
import type { DeliveryTrackingSnapshot } from "@/lib/tracking/delivery-tracking-types";

type Props = {
  snapshot: DeliveryTrackingSnapshot;
  /** Customer page shows richer chrome */
  variant?: "customer" | "staff";
};

export function DeliveryTrackingSection({ snapshot, variant = "customer" }: Props) {
  const isStaff = variant === "staff";

  return (
    <section
      className={
        isStaff
          ? "rounded-xl border bg-card p-4 shadow-sm"
          : "rounded-xl border border-primary/15 bg-card p-5 shadow-sm md:p-6"
      }
    >
      <h2 className={isStaff ? "text-base font-semibold" : "text-lg font-semibold"}>
        {isStaff ? "Delivery map (simulated)" : "Live delivery map"}
      </h2>
      <p className="mt-1 text-sm font-medium text-foreground">{snapshot.heading}</p>
      <p className="mt-1 text-sm text-muted-foreground">{snapshot.subheading}</p>
      <div className={isStaff ? "mt-4" : "mt-6"}>
        <DeliveryRouteMap snapshot={snapshot} compact={isStaff} />
      </div>
    </section>
  );
}
