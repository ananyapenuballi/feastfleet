import "server-only";

import { FulfillmentType, OrderStatus } from "@prisma/client";

import type { DeliveryTrackingSnapshot, TrackingLatLng } from "@/lib/tracking/delivery-tracking-types";

export type { DeliveryTrackingSnapshot, TrackingLatLng } from "@/lib/tracking/delivery-tracking-types";

function n(v: unknown, fallback: number): number {
  const x = Number(v);
  return Number.isFinite(x) ? x : fallback;
}

/** Rough offset in degrees (~2 km in Bay Area) for demo when address has no coordinates */
function fallbackDropoff(pickup: TrackingLatLng): TrackingLatLng {
  return { lat: pickup.lat - 0.019, lng: pickup.lng + 0.024 };
}

function interpolate(a: TrackingLatLng, b: TrackingLatLng, t: number): TrackingLatLng {
  const u = Math.min(1, Math.max(0, t));
  return {
    lat: a.lat + (b.lat - a.lat) * u,
    lng: a.lng + (b.lng - a.lng) * u,
  };
}

type BuildArgs = {
  fulfillmentType: FulfillmentType;
  status: OrderStatus;
  hasDriverAssignment: boolean;
  restaurant: {
    name: string;
    latitude: unknown;
    longitude: unknown;
    addressText: string;
    city: string;
  };
  address: {
    addressLine1: string;
    city: string;
    state: string | null;
    postalCode: string;
    latitude: unknown;
    longitude: unknown;
  } | null;
};

export function buildDeliveryTrackingSnapshot(args: BuildArgs): DeliveryTrackingSnapshot | null {
  if (args.fulfillmentType !== FulfillmentType.DELIVERY) return null;

  const pickup: TrackingLatLng = {
    lat: n(args.restaurant.latitude, 37.35),
    lng: n(args.restaurant.longitude, -121.9),
  };

  const dropoffCoords: TrackingLatLng =
    args.address?.latitude != null &&
    args.address?.longitude != null &&
    Number.isFinite(Number(args.address.latitude)) &&
    Number.isFinite(Number(args.address.longitude))
      ? { lat: n(args.address.latitude, pickup.lat), lng: n(args.address.longitude, pickup.lng) }
      : fallbackDropoff(pickup);

  const dropLabel = args.address
    ? `${args.address.addressLine1}, ${args.address.city}`
    : "Delivery address";

  const pickupLabel = args.restaurant.name;

  if (args.status === OrderStatus.CANCELLED) {
    return {
      heading: "Delivery cancelled",
      subheading: "Live map tracking is not shown for cancelled orders.",
      phase: "cancelled",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: null,
      routePercent: 0,
      showCourierMarker: false,
      showRouteLine: false,
      cancelled: true,
    };
  }

  if (args.status === OrderStatus.DELIVERED) {
    return {
      heading: "Delivered",
      subheading: "Courier completed this drop-off.",
      phase: "delivered",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: { ...dropoffCoords },
      routePercent: 100,
      showCourierMarker: true,
      showRouteLine: true,
      cancelled: false,
    };
  }

  const preReady =
    args.status === OrderStatus.PENDING ||
    args.status === OrderStatus.CONFIRMED ||
    args.status === OrderStatus.PREPARING;

  if (preReady) {
    return {
      heading: "Kitchen & routing",
      subheading:
        "Your meal is being prepared. A courier will appear on the map once the restaurant marks the order ready and someone claims the run.",
      phase: "kitchen",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: null,
      routePercent: 8,
      showCourierMarker: false,
      showRouteLine: true,
      cancelled: false,
    };
  }

  if (args.status === OrderStatus.READY && !args.hasDriverAssignment) {
    return {
      heading: "Waiting for a courier",
      subheading:
        "Your order is ready at the restaurant. The map updates when a driver claims this delivery.",
      phase: "waiting_courier",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: null,
      routePercent: 15,
      showCourierMarker: false,
      showRouteLine: true,
      cancelled: false,
    };
  }

  if (args.status === OrderStatus.READY && args.hasDriverAssignment) {
    return {
      heading: "Courier at restaurant",
      subheading: "Your driver is at the pickup location.",
      phase: "at_pickup",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: { ...pickup },
      routePercent: 18,
      showCourierMarker: true,
      showRouteLine: true,
      cancelled: false,
    };
  }

  if (args.status === OrderStatus.PICKED_UP) {
    const t = 0.38;
    return {
      heading: "Picked up — heading your way",
      subheading: "Your order left the restaurant and is en route to you.",
      phase: "picked_up",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: interpolate(pickup, dropoffCoords, t),
      routePercent: Math.round(t * 100),
      showCourierMarker: true,
      showRouteLine: true,
      cancelled: false,
    };
  }

  if (args.status === OrderStatus.OUT_FOR_DELIVERY) {
    const t = 0.78;
    return {
      heading: "On the way",
      subheading: "Almost there — your courier is close to the delivery address.",
      phase: "out_for_delivery",
      pickup: { ...pickup, label: pickupLabel },
      dropoff: { ...dropoffCoords, label: dropLabel },
      courier: interpolate(pickup, dropoffCoords, t),
      routePercent: Math.round(t * 100),
      showCourierMarker: true,
      showRouteLine: true,
      cancelled: false,
    };
  }

  return {
    heading: "Delivery in progress",
    subheading: "Tracking updates as your order moves.",
    phase: "kitchen",
    pickup: { ...pickup, label: pickupLabel },
    dropoff: { ...dropoffCoords, label: dropLabel },
    courier: null,
    routePercent: 10,
    showCourierMarker: false,
    showRouteLine: true,
    cancelled: false,
  };
}
