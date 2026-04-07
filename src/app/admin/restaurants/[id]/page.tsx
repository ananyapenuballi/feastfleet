import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminRestaurantActions } from "@/components/admin/admin-restaurant-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { getAdminRestaurant } from "@/lib/data/admin";
import { RestaurantStatus } from "@prisma/client";

type PageProps = { params: { id: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return { title: `Restaurant ${params.id.slice(0, 8)}…` };
}

function statusClass(status: RestaurantStatus) {
  switch (status) {
    case RestaurantStatus.ACTIVE:
      return "border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100";
    case RestaurantStatus.SUSPENDED:
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case RestaurantStatus.PENDING_APPROVAL:
      return "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100";
    default:
      return "";
  }
}

export default async function AdminRestaurantDetailPage({ params }: PageProps) {
  const r = await getAdminRestaurant(params.id);
  if (!r) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="mb-2 -ml-2 h-8 px-2" asChild>
            <Link href={ROUTES.adminRestaurants}>← All restaurants</Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">{r.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{r.slug}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="outline" className={statusClass(r.status)}>
              {r.status}
            </Badge>
            {r.isActive ? <Badge variant="secondary">Listing active</Badge> : <Badge variant="outline">Listing hidden</Badge>}
            {r.featured ? <Badge>Featured</Badge> : null}
          </div>
        </div>
      </div>

      <section className="rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="font-semibold">Operations</h2>
        <p className="mt-1 text-sm text-muted-foreground">Activate, hide, or suspend this venue.</p>
        <div className="mt-4">
          <AdminRestaurantActions
            restaurantId={r.id}
            name={r.name}
            currentStatus={r.status}
            isActive={r.isActive}
          />
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="font-semibold">Details</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div>
              <dt className="text-muted-foreground">Cuisine</dt>
              <dd>{r.cuisine}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Address</dt>
              <dd>{r.addressText}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">City</dt>
              <dd>{[r.city, r.state].filter(Boolean).join(", ")}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Description</dt>
              <dd className="text-muted-foreground line-clamp-4">{r.description}</dd>
            </div>
          </dl>
        </section>
        <section className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="font-semibold">Counts</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Orders: {r._count.orders}</li>
            <li>Staff links: {r._count.staff}</li>
            <li>Created: {r.createdAt.toLocaleString()}</li>
            <li>Updated: {r.updatedAt.toLocaleString()}</li>
          </ul>
          <Button className="mt-6" variant="outline" size="sm" asChild>
            <Link href={`/restaurants/${r.slug}`} target="_blank" rel="noreferrer">
              Open public page
            </Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
