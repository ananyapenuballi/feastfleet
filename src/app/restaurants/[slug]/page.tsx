import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { ChevronRight, Clock, MapPin } from "lucide-react";
import { UserRole } from "@prisma/client";

import type { MenuItemForRestaurantMenu } from "@/components/cart/menu-item-row";
import { RestaurantSaveArea } from "@/components/engagement/restaurant-save-area";
import { RestaurantMenu } from "@/components/restaurants/restaurant-menu";
import { SafeImage } from "@/components/restaurants/safe-image";
import { RestaurantReviewList } from "@/components/reviews/review-list";
import { StarRatingDisplay } from "@/components/reviews/star-rating-display";
import { Badge } from "@/components/ui/badge";
import { authOptions } from "@/lib/auth/options";
import { isRestaurantFavorited } from "@/lib/data/favorites";
import { listReviewsForRestaurant } from "@/lib/data/reviews";
import { getRestaurantBySlug } from "@/lib/data/restaurants";
import { formatDeliveryWindow, formatRating, formatUsd } from "@/lib/format";
import { ROUTES } from "@/lib/constants";
import type { ClientOptionGroup } from "@/types/menu-cart";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1600&q=80";

type PageProps = { params: { slug: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const restaurant = await getRestaurantBySlug(params.slug);
  if (!restaurant) return { title: "Restaurant" };
  return {
    title: restaurant.name,
    description: restaurant.description.slice(0, 160),
  };
}

function toClientOptionGroups(
  groups: {
    id: string;
    name: string;
    isRequired: boolean;
    minChoices: number;
    maxChoices: number;
    options: {
      id: string;
      name: string;
      priceModifier: unknown;
      isAvailable: boolean;
      isDefault: boolean;
    }[];
  }[]
): ClientOptionGroup[] {
  return groups.map((g) => ({
    id: g.id,
    name: g.name,
    isRequired: g.isRequired,
    minChoices: g.minChoices,
    maxChoices: g.maxChoices,
    options: g.options.map((o) => ({
      id: o.id,
      name: o.name,
      priceModifier: String(o.priceModifier ?? 0),
      isAvailable: o.isAvailable,
      isDefault: o.isDefault,
    })),
  }));
}

function toMenuItemForRow(item: {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: unknown;
  imageUrl: string;
  imageFallbackUrl: string | null;
  isVegetarian: boolean;
  isBestseller: boolean;
  isNew: boolean;
  spiceLevel: number | null;
  isAvailable: boolean;
  optionGroups: {
    id: string;
    name: string;
    isRequired: boolean;
    minChoices: number;
    maxChoices: number;
    options: {
      id: string;
      name: string;
      priceModifier: unknown;
      isAvailable: boolean;
      isDefault: boolean;
    }[];
  }[];
}): MenuItemForRestaurantMenu {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    imageUrl: item.imageUrl,
    imageFallbackUrl: item.imageFallbackUrl,
    isVegetarian: item.isVegetarian,
    isBestseller: item.isBestseller,
    isNew: item.isNew,
    spiceLevel: item.spiceLevel,
    isAvailable: item.isAvailable,
    slug: item.slug,
    optionGroups: toClientOptionGroups(item.optionGroups),
  };
}

export default async function RestaurantDetailPage({ params }: PageProps) {
  const restaurant = await getRestaurantBySlug(params.slug);
  if (!restaurant) notFound();

  const session = await getServerSession(authOptions);
  const customerId = session?.user?.id;
  const isCustomer = session?.user?.role === UserRole.CUSTOMER && Boolean(customerId);
  const [reviews, favorited] = await Promise.all([
    listReviewsForRestaurant(restaurant.id, 40),
    isCustomer && customerId ? isRestaurantFavorited(customerId, restaurant.id) : Promise.resolve(false),
  ]);

  const loginHref = `${ROUTES.login}?callbackUrl=${encodeURIComponent(`/restaurants/${params.slug}`)}`;

  const bannerFallback = restaurant.imageFallbackUrl ?? FALLBACK_IMG;
  const logoFallback = restaurant.imageFallbackUrl ?? FALLBACK_IMG;

  const menuCategories = restaurant.categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    menuItems: c.menuItems.map(toMenuItemForRow),
  }));

  const restaurantCartContext = {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    deliveryFee: String(restaurant.deliveryFee),
    freeDelivery: restaurant.freeDelivery,
  };

  const locationLine = [restaurant.addressText, restaurant.city, restaurant.state, restaurant.postalCode]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col">
      <div className="relative aspect-[21/9] max-h-[320px] w-full bg-muted md:max-h-[380px]">
        <SafeImage
          src={restaurant.bannerImageUrl}
          fallback={bannerFallback}
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
      </div>

      <div className="container max-w-screen-2xl px-4 pb-16 pt-6 md:px-6">
        <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <Link href={ROUTES.home} className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          <Link href={ROUTES.restaurants} className="hover:text-foreground">
            Restaurants
          </Link>
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
          <span className="text-foreground">{restaurant.name}</span>
        </nav>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4 md:gap-5">
            <div className="relative -mt-16 h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4 border-background bg-card shadow-md md:-mt-20 md:h-24 md:w-24">
              <SafeImage
                src={restaurant.logoImageUrl}
                fallback={logoFallback}
                alt=""
                width={96}
                height={96}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 pt-1 md:pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{restaurant.name}</h1>
                {restaurant.featured ? <Badge>Featured</Badge> : null}
                {restaurant.freeDelivery ? <Badge variant="success">Free delivery</Badge> : null}
                {restaurant.promoLabel ? (
                  <Badge variant="secondary" className="bg-amber-500/15 text-amber-950 dark:text-amber-100">
                    {restaurant.promoLabel}
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-muted-foreground">{restaurant.cuisine}</p>
              {restaurant.promoHeadline ? (
                <p className="mt-2 text-sm font-medium text-primary/90">{restaurant.promoHeadline}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex flex-wrap items-center gap-2 rounded-md bg-muted px-2 py-1 font-medium">
                  <StarRatingDisplay rating={Number(restaurant.rating)} size="md" />
                  <span className="tabular-nums">{formatRating(restaurant.rating)}</span>
                  {restaurant.reviewCount > 0 ? (
                    <span className="font-normal text-muted-foreground">({restaurant.reviewCount} reviews)</span>
                  ) : (
                    <span className="font-normal text-muted-foreground">(be the first)</span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {formatDeliveryWindow(restaurant.deliveryTimeMin, restaurant.deliveryTimeMax)}
                </span>
              </div>
              <div className="mt-4">
                <RestaurantSaveArea
                  isCustomer={isCustomer}
                  loginHref={loginHref}
                  restaurantId={restaurant.id}
                  initialFavorited={favorited}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-4 text-sm shadow-sm lg:max-w-sm lg:shrink-0">
            <p className="font-medium">Delivery</p>
            <p className="mt-2 text-muted-foreground">
              Fee {formatUsd(restaurant.deliveryFee)}
              {restaurant.minimumOrder != null ?
                <> · Min order {formatUsd(restaurant.minimumOrder)}</>
              : null}
            </p>
            <p className="mt-3 inline-flex items-start gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              {locationLine}
            </p>
            <p className="mt-3 text-muted-foreground">
              <span className="font-medium text-foreground">Hours · </span>
              {restaurant.openingHoursSummary}
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Fees and minimums apply at checkout. One restaurant per cart across the marketplace.
            </p>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-pretty text-muted-foreground leading-relaxed">{restaurant.description}</p>

        <section className="mt-14 border-t pt-12">
          <h2 className="text-2xl font-bold tracking-tight">Menu</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Choose options where required, add to your cart, then check out from the header. Unavailable dishes are
            hidden by the kitchen.
          </p>
          <div className="mt-8">
            <RestaurantMenu restaurant={restaurantCartContext} categories={menuCategories} />
          </div>
        </section>

        <section className="mt-14 border-t pt-12">
          <h2 className="text-2xl font-bold tracking-tight">Reviews</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            From verified orders. After your meal, rate the run from your order detail page.
          </p>
          <div className="mt-6">
            <RestaurantReviewList reviews={reviews} />
          </div>
        </section>
      </div>
    </div>
  );
}
