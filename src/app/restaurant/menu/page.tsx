import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { RestaurantMenuManager } from "@/components/restaurant/restaurant-menu-manager";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getRestaurantMenuForStaff } from "@/lib/data/restaurant-partner";
import { listStaffRestaurantsForUser } from "@/lib/data/restaurant-staff";

export const metadata: Metadata = {
  title: "Menu management",
  description: "Edit sections, items, and availability for your restaurant.",
};

type PageProps = {
  searchParams: { r?: string };
};

export default async function RestaurantMenuPage({ searchParams }: PageProps) {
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
          Once your account is assigned to a location, you can manage the menu here.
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

  const raw = await getRestaurantMenuForStaff(restaurantId);
  const categories = raw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    menuItems: c.menuItems.map((m) => ({
      id: m.id,
      categoryId: m.categoryId,
      name: m.name,
      slug: m.slug,
      description: m.description,
      price: m.price.toString(),
      imageUrl: m.imageUrl,
      imageFallbackUrl: m.imageFallbackUrl,
      isAvailable: m.isAvailable,
      isBestseller: m.isBestseller,
      isNew: m.isNew,
      isVegetarian: m.isVegetarian,
      sortOrder: m.sortOrder,
    })),
  }));

  return (
    <RestaurantMenuManager
      restaurants={restaurants}
      restaurantId={selected.id}
      restaurantName={selected.name}
      categories={categories}
    />
  );
}
