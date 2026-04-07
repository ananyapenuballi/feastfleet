export type TrackingLatLng = { lat: number; lng: number };

export type DeliveryTrackingSnapshot = {
  heading: string;
  subheading: string;
  phase:
    | "kitchen"
    | "waiting_courier"
    | "at_pickup"
    | "picked_up"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  pickup: TrackingLatLng & { label: string };
  dropoff: TrackingLatLng & { label: string };
  courier: TrackingLatLng | null;
  routePercent: number;
  showCourierMarker: boolean;
  showRouteLine: boolean;
  cancelled: boolean;
};
