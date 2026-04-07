import type { Metadata } from "next";
import Link from "next/link";

import { AdminDriverActions } from "@/components/admin/admin-driver-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import type { DriverOnlineFilter, UserActiveFilter } from "@/lib/data/admin";
import { listAdminDrivers } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin — Drivers",
  description: "Driver accounts and availability.",
};

function parseOnline(raw: string | undefined): DriverOnlineFilter {
  if (raw === "online" || raw === "offline") return raw;
  return "all";
}

function parseUserActive(raw: string | undefined): UserActiveFilter {
  if (raw === "active" || raw === "inactive") return raw;
  return "all";
}

export default async function AdminDriversPage({
  searchParams,
}: {
  searchParams: { q?: string; online?: string; user?: string };
}) {
  const q = searchParams.q?.trim();
  const online = parseOnline(searchParams.online);
  const userActive = parseUserActive(searchParams.user);

  const drivers = await listAdminDrivers({
    q: q || undefined,
    online,
    userActive,
  });

  const buildHref = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const next = {
      q: q || undefined,
      online: online === "all" ? undefined : online,
      user: userActive === "all" ? undefined : userActive,
      ...patch,
    };
    if (next.q) p.set("q", next.q);
    if (next.online) p.set("online", next.online);
    if (next.user) p.set("user", next.user);
    const s = p.toString();
    return s ? `${ROUTES.adminDrivers}?${s}` : ROUTES.adminDrivers;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Drivers</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Availability reflects the driver pool toggle. Deactivating an account forces them offline.
        </p>
      </div>

      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="online" value={searchParams.online ?? "all"} />
        <input type="hidden" name="user" value={searchParams.user ?? "all"} />
        <div className="flex-1 space-y-1">
          <label htmlFor="q" className="text-sm font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Email or name"
            className="h-10 w-full max-w-md rounded-md border border-input bg-background px-3 text-sm"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap gap-2">
        <span className="w-full text-xs font-medium text-muted-foreground sm:w-auto sm:py-2">Pool</span>
        {(["all", "online", "offline"] as const).map((key) => (
          <Button key={key} variant={online === key ? "default" : "outline"} size="sm" asChild>
            <Link href={buildHref({ online: key === "all" ? undefined : key })}>
              {key === "all" ? "All" : key === "online" ? "Online" : "Offline"}
            </Link>
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="w-full text-xs font-medium text-muted-foreground sm:w-auto sm:py-2">Account</span>
        {(["all", "active", "inactive"] as const).map((key) => (
          <Button key={key} variant={userActive === key ? "default" : "outline"} size="sm" asChild>
            <Link href={buildHref({ user: key === "all" ? undefined : key })}>
              {key === "all" ? "All" : key === "active" ? "Active" : "Inactive"}
            </Link>
          </Button>
        ))}
      </div>

      {drivers.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center text-sm text-muted-foreground">
          No drivers match these filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Pool</th>
                <th className="px-4 py-3">Assignments (total)</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => {
                const hasProfile = Boolean(d.driverProfile);
                const avail = d.driverProfile?.isAvailable ?? false;
                return (
                  <tr key={d.id} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{d.name}</p>
                      <p className="text-muted-foreground">{d.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      {d.isActive ? (
                        <Badge className="border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline">Inactive</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {!hasProfile ? (
                        <Badge variant="outline">No profile</Badge>
                      ) : avail ? (
                        <Badge variant="secondary">Online</Badge>
                      ) : (
                        <Badge variant="outline">Offline</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{d._count.driverAssignments}</td>
                    <td className="px-4 py-3 align-top">
                      <AdminDriverActions
                        driverUserId={d.id}
                        name={d.name}
                        email={d.email}
                        userIsActive={d.isActive}
                        isAvailable={avail}
                        hasProfile={hasProfile}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
