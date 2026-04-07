import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";

import { RestaurantSettingsForm } from "@/components/restaurant/restaurant-settings-form";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getRestaurantForPartnerSettings } from "@/lib/data/restaurant-partner";
import {
  getStaffRoleForRestaurant,
  listStaffRestaurantsForUser,
  staffCanEditRestaurantVisibility,
} from "@/lib/data/restaurant-staff";

export const metadata: Metadata = {
  title: "Restaurant settings",
  description: "Update storefront copy, fees, and listing options.",
};

type PageProps = {
  searchParams: { r?: string };
};

export default async function RestaurantSettingsPage({ searchParams }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect(ROUTES.login);
  }

  const restaurants = await listStaffRestaurantsForUser(session.user.id);
  if (!restaurants.length) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-16 text-center">
        <p className="font-medium">No restaurant linked</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Settings unlock when your staff account is connected to a location.
        </p>
        <Button className="mt-6" variant="outline" asChild>
          <Link href={ROUTES.restaurantDashboard}>Back to dashboard</Link>
        </Button>
      </div>
    );
  }

  const rParam = typeof searchParams.r === "string" ? searchParams.r : undefined;
  const restaurantId =
    (rParam && restaurants.some((x) => x.id === rParam) ? rParam : null) ?? restaurants[0].id;
  const selected = restaurants.find((x) => x.id === restaurantId)!;

  const data = await getRestaurantForPartnerSettings(restaurantId);
  if (!data) notFound();

  const role = await getStaffRoleForRestaurant(session.user.id, restaurantId);
  const canEditVisibility = role ? staffCanEditRestaurantVisibility(role) : false;

  const initial = {
    description: data.description,
    openingHoursSummary: data.openingHoursSummary,
    deliveryFee: data.deliveryFee.toString(),
    minimumOrder: data.minimumOrder != null ? data.minimumOrder.toString() : null,
    freeDelivery: data.freeDelivery,
    promoLabel: data.promoLabel,
    promoHeadline: data.promoHeadline,
    isActive: data.isActive,
    status: data.status,
  };

  return (
    <RestaurantSettingsForm
      restaurants={restaurants}
      restaurantId={selected.id}
      restaurantName={selected.name}
      initial={initial}
      canEditVisibility={canEditVisibility}
    />
  );
}
