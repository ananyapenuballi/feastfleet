"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const DEFAULT_INTERVAL_MS = 12_000;

type Props = {
  enabled: boolean;
  intervalMs?: number;
  className?: string;
};

/**
 * Lightweight live refresh for server components. Swap interval for SSE/Pusher later without
 * changing page structure.
 */
export function ActiveOrderPoller({ enabled, intervalMs = DEFAULT_INTERVAL_MS, className }: Props) {
  const router = useRouter();
  const [hint, setHint] = useState(false);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      setHint(true);
      if (hintTimer.current) clearTimeout(hintTimer.current);
      hintTimer.current = setTimeout(() => setHint(false), 900);
      router.refresh();
    };

    const id = setInterval(tick, intervalMs);
    return () => {
      clearInterval(id);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
  }, [enabled, intervalMs, router]);

  if (!enabled) return null;

  return (
    <p
      className={className}
      aria-live="polite"
      data-active-order-poller=""
    >
      {hint ? (
        <span className="text-muted-foreground">Updating…</span>
      ) : (
        <span className="text-muted-foreground">Refreshes automatically while this order is in progress.</span>
      )}
    </p>
  );
}
