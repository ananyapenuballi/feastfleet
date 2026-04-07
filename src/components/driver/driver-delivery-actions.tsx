"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  claimDeliveryOrderAction,
  driverMarkDeliveredAction,
  driverMarkOutForDeliveryAction,
  driverMarkPickedUpAction,
} from "@/actions/driver-delivery";
import { Button } from "@/components/ui/button";
import type { DriverDeliveryView } from "@/lib/data/driver-deliveries";
import { OrderStatus } from "@prisma/client";

type Props = {
  view: DriverDeliveryView;
  orderId: string;
  status: OrderStatus;
};

export function DriverDeliveryActions({ view, orderId, status }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(fn: () => Promise<{ ok: boolean; message?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        setError("message" in res && res.message ? res.message : "Something went wrong.");
        return;
      }
      router.refresh();
    });
  }

  if (view === "pool") {
    return (
      <div className="space-y-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="button" disabled={pending} onClick={() => run(() => claimDeliveryOrderAction({ orderId }))}>
          Claim delivery
        </Button>
      </div>
    );
  }

  if (status === OrderStatus.DELIVERED || status === OrderStatus.CANCELLED) {
    return <p className="text-sm text-muted-foreground">This run is closed.</p>;
  }

  if (status === OrderStatus.READY) {
    return (
      <div className="space-y-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button
          type="button"
          disabled={pending}
          onClick={() => run(() => driverMarkPickedUpAction({ orderId }))}
        >
          Mark picked up
        </Button>
        <p className="text-xs text-muted-foreground">Confirm you collected the order from the restaurant.</p>
      </div>
    );
  }

  if (status === OrderStatus.PICKED_UP) {
    return (
      <div className="space-y-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button
          type="button"
          disabled={pending}
          onClick={() => run(() => driverMarkOutForDeliveryAction({ orderId }))}
        >
          Mark out for delivery
        </Button>
      </div>
    );
  }

  if (status === OrderStatus.OUT_FOR_DELIVERY) {
    return (
      <div className="space-y-2">
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button
          type="button"
          disabled={pending}
          onClick={() => run(() => driverMarkDeliveredAction({ orderId }))}
        >
          Mark delivered
        </Button>
      </div>
    );
  }

  return (
    <p className="text-sm text-muted-foreground">
      This order is not ready for driver actions yet. Check back when the restaurant marks it ready.
    </p>
  );
}
