"use client";

import { cn } from "@/lib/utils";
import type { DeliveryTrackingSnapshot, TrackingLatLng } from "@/lib/tracking/delivery-tracking-types";

type Props = {
  snapshot: DeliveryTrackingSnapshot;
  className?: string;
  /** Tighter layout for staff admin sidebars */
  compact?: boolean;
};

function buildProjector(points: TrackingLatLng[], w: number, h: number, pad: number) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);
  const latSpan = Math.max(maxLat - minLat, 0.006);
  const lngSpan = Math.max(maxLng - minLng, 0.006);
  minLat -= latSpan * 0.2;
  maxLat += latSpan * 0.2;
  minLng -= lngSpan * 0.2;
  maxLng += lngSpan * 0.2;
  const innerW = w - 2 * pad;
  const innerH = h - 2 * pad;
  return (lat: number, lng: number) => ({
    x: pad + ((lng - minLng) / (maxLng - minLng)) * innerW,
    y: pad + (1 - (lat - minLat) / (maxLat - minLat)) * innerH,
  });
}

export function DeliveryRouteMap({ snapshot, className, compact }: Props) {
  const w = compact ? 280 : 320;
  const h = compact ? 140 : 180;
  const pad = 22;

  const pts: TrackingLatLng[] = [snapshot.pickup, snapshot.dropoff];
  if (snapshot.courier) pts.push(snapshot.courier);
  const project = buildProjector(pts, w, h, pad);

  const A = project(snapshot.pickup.lat, snapshot.pickup.lng);
  const B = project(snapshot.dropoff.lat, snapshot.dropoff.lng);
  const C = snapshot.courier ? project(snapshot.courier.lat, snapshot.courier.lng) : null;

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-gradient-to-b from-sky-500/10 via-background to-emerald-500/10",
          snapshot.cancelled && "opacity-60"
        )}
      >
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="h-auto w-full text-foreground"
          role="img"
          aria-label="Simulated delivery route map"
        >
          <defs>
            <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <rect width={w} height={h} fill="hsl(var(--muted) / 0.25)" />
          {snapshot.showRouteLine ? (
            <>
              <line
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke="hsl(var(--border))"
                strokeWidth={2}
                strokeDasharray="6 6"
                opacity={0.9}
              />
              <line
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke="url(#routeGlow)"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.9}
              />
            </>
          ) : null}

          {/* Restaurant */}
          <g transform={`translate(${A.x},${A.y})`}>
            <circle r={compact ? 9 : 11} className="fill-emerald-600" />
            <circle r={compact ? 11 : 13} className="fill-none stroke-background" strokeWidth={2} />
          </g>

          {/* Drop-off */}
          <g transform={`translate(${B.x},${B.y})`}>
            <circle r={compact ? 9 : 11} className="fill-sky-600" />
            <circle r={compact ? 11 : 13} className="fill-none stroke-background" strokeWidth={2} />
          </g>

          {/* Courier */}
          {snapshot.showCourierMarker && C ? (
            <g transform={`translate(${C.x},${C.y})`} className="animate-pulse">
              <circle r={compact ? 12 : 14} className="fill-amber-500/25" />
              <circle r={compact ? 8 : 10} className="fill-amber-500" />
              <circle r={compact ? 10 : 12} className="fill-none stroke-background" strokeWidth={2} />
            </g>
          ) : null}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />
          Restaurant
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-sky-600" />
          Your address
        </span>
        {snapshot.showCourierMarker ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
            Courier (simulated)
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>Route progress</span>
          <span className="tabular-nums font-medium text-foreground">{snapshot.routePercent}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${snapshot.routePercent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          Positions are simulated from your addresses and order status — not live GPS. Real tracking can plug in
          here later.
        </p>
      </div>
    </div>
  );
}
