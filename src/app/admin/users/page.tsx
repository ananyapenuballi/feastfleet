import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";

import { AdminUserActions } from "@/components/admin/admin-user-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth/options";
import { ROUTES } from "@/lib/constants";
import { getLoneActiveAdminId, listAdminUsers } from "@/lib/data/admin";
import { UserRole } from "@prisma/client";

export const metadata: Metadata = {
  title: "Admin — Users",
  description: "Platform users by role.",
};

const ROLE_OPTIONS: (UserRole | "all")[] = [
  "all",
  UserRole.CUSTOMER,
  UserRole.RESTAURANT_STAFF,
  UserRole.DRIVER,
  UserRole.ADMIN,
];

function parseRole(raw: string | undefined): UserRole | undefined {
  if (!raw || raw === "all") return undefined;
  return Object.values(UserRole).includes(raw as UserRole) ? (raw as UserRole) : undefined;
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { role?: string; q?: string };
}) {
  const session = await getServerSession(authOptions);
  const actorUserId = session?.user?.id ?? "";
  const roleFilter = parseRole(searchParams.role);
  const q = searchParams.q?.trim();

  const [users, loneActiveAdminId] = await Promise.all([
    listAdminUsers({ role: roleFilter, q: q || undefined }),
    getLoneActiveAdminId(),
  ]);

  const buildHref = (r: UserRole | "all") => {
    const p = new URLSearchParams();
    if (r !== "all") p.set("role", r);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `${ROUTES.adminUsers}?${s}` : ROUTES.adminUsers;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">Search and filter by role. Sensitive actions require confirmation.</p>
      </div>

      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <input type="hidden" name="role" value={searchParams.role ?? "all"} />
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
        {ROLE_OPTIONS.map((r) => (
          <Button key={r} variant={roleFilter === (r === "all" ? undefined : r) ? "default" : "outline"} size="sm" asChild>
            <Link href={buildHref(r)}>{r === "all" ? "All roles" : r}</Link>
          </Button>
        ))}
      </div>

      {users.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-14 text-center text-sm text-muted-foreground">
          No users match these filters.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs font-medium uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 w-[200px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary">{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {u.isActive ? (
                      <Badge className="border-emerald-600/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100">
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">
                        Inactive
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{u.createdAt.toLocaleDateString()}</td>
                  <td className="px-4 py-3 align-top">
                    <AdminUserActions
                      userId={u.id}
                      email={u.email}
                      name={u.name}
                      role={u.role}
                      isActive={u.isActive}
                      actorUserId={actorUserId}
                      loneActiveAdminId={loneActiveAdminId}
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
