"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { setDriverAvailabilityAction } from "@/actions/driver-delivery";
import { Button } from "@/components/ui/button";

type Props = {
  initialIsAvailable: boolean;
};

export function DriverAvailabilityToggle({ initialIsAvailable }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function setAvailable(next: boolean) {
    setError(null);
    startTransition(async () => {
      const res = await setDriverAvailabilityAction({ isAvailable: next });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={initialIsAvailable ? "default" : "outline"}
          disabled={pending || initialIsAvailable}
          onClick={() => setAvailable(true)}
        >
          Go online
        </Button>
        <Button
          type="button"
          variant={!initialIsAvailable ? "secondary" : "outline"}
          disabled={pending || !initialIsAvailable}
          onClick={() => setAvailable(false)}
        >
          Go offline
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Status:{" "}
        <span className="font-medium text-foreground">
          {initialIsAvailable ? "Online — pool visible" : "Offline"}
        </span>
      </p>
    </div>
  );
}
