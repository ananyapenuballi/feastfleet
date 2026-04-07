import type { Metadata } from "next";
import Link from "next/link";

import { AdminRestaurantActions } from "@/components/admin/admin-restaurant-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { listAdminRestaurants } from "@/lib/data/admin";
import { RestaurantStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Admin — Restaurants",
  description: "Restaurants and listing status.",
};

const STATUS_FILTERS: (RestaurantStatus | "all")[] = [
  "all",
  RestaurantStatus.ACTIVE,
  RestaurantStatus.PENDING_APPROVAL,
  RestaurantStatus.INACTIVE,
  RestaurantStatus.SUSPENDED,
];

function parseStatus(raw: string | undefined): RestaurantStatus | undefined {
  if (!raw || raw === "all") return undefined;
  return Object.values(RestaurantStatus).includes(raw as RestaurantStatus)
    ? (raw as RestaurantStatus)
    : undefined;
}

function statusBadgeVariant(status: RestaurantStatus) {
  switch (status) {
    case RestaurantStatus.ACTIVE:
      return "border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100";
    case RestaurantStatus.SUSPENDED:
      return "border-destructive/40 bg-destructive/10 text-destructive";
    case RestaurantStatus.PENDING_APPROVAL:
      return "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export default async function AdminRestaurantsPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  const statusFilter = parseStatus(searchParams.status);
  const q = searchParams.q?.trim();

  const restaurants = await listAdminRestaurants({
    status: statusFilter,
    q: q || undefined,
  });

  const buildHref = (s: RestaurantStatus | "all") => {
    const p = new URLSearchParams();
    if (s !== "all") p.set("status", s);
    if (q) p.set("q", q);
    const str = p.toString();
    return str ? `${ROUTES.adminRestaurants}?${str}` : ROUTES.adminRestaurants;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Restaurants</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Filter by approval status, search, and adjust listing visibility.
        </p>
      </div>

      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="status" value={searchParams.status ?? "all"} />
        <div className="flex-1 space-y-1">
          <label htmlFor="q" className="text-sm font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Name, slug, or city"
            className="h-10 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <Button
            key={s}
            variant={statusFilter === (s === "all" ? undefined : s) ? "default" : "outline"}
            size="sm"
            asChild
          >
            <Link href={buildHref(s)}>{s === "all" ? "All statuses" : s}</Link>
          </Button>
        ))}
      </div>

      {restaurants.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center text-sm text-muted-foreground">
          No restaurants match these filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Restaurant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Listing</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`${ROUTES.adminRestaurants}/${r.id}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {r.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{r.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={statusBadgeVariant(r.status)}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {r.isActive ? (
                      <Badge variant="secondary">Visible</Badge>
                    ) : (
                      <Badge variant="outline">Hidden</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{r.city}</td>
                  <td className="px-4 py-3 align-top">
                    <AdminRestaurantActions
                      restaurantId={r.id}
                      name={r.name}
                      currentStatus={r.status}
                      isActive={r.isActive}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
