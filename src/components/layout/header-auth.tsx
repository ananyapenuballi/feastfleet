"use client";

import Link from "next/link";
import { UserRole } from "@prisma/client";
import { signOut, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export function HeaderAuth() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="h-9 w-28 animate-pulse rounded-md bg-muted" aria-hidden />;
  }

  if (session?.user) {
    let display =
      session.user.name?.trim() || session.user.email?.trim() || "Account";
    if (/^hello$/i.test(display)) {
      display = session.user.email?.trim() || display;
    }

    return (
      <div className="flex items-center gap-2">
        {session.user.role === UserRole.ADMIN ? (
          <Button variant="secondary" size="sm" className="shrink-0 px-2 sm:px-3" asChild>
            <Link href={ROUTES.admin} title="Platform admin — users, restaurants, orders">
              Admin
            </Link>
          </Button>
        ) : null}
        {session.user.role === UserRole.DRIVER ? (
          <Button variant="secondary" size="sm" className="shrink-0 px-2 sm:px-3" asChild>
            <Link href={ROUTES.driverDashboard} title="Driver dashboard — availability and deliveries">
              Driver hub
            </Link>
          </Button>
        ) : null}
        {session.user.role === UserRole.RESTAURANT_STAFF ? (
          <Button variant="secondary" size="sm" className="shrink-0 px-2 sm:px-3" asChild>
            <Link href={ROUTES.restaurantDashboard} title="Restaurant partner portal — orders, menu, settings">
              Partner
            </Link>
          </Button>
        ) : null}
        <span
          className="hidden max-w-[160px] truncate text-sm text-muted-foreground lg:inline"
          title={session.user.email ?? undefined}
        >
          {display}
        </span>
        <Button variant="outline" size="sm" type="button" onClick={() => signOut({ callbackUrl: ROUTES.home })}>
          Log out
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
        <Link href={ROUTES.login}>Sign in</Link>
      </Button>
      <Button size="sm" asChild>
        <Link href={ROUTES.signup}>Get started</Link>
      </Button>
    </>
  );
}
