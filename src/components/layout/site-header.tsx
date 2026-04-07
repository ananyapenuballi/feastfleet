import Link from "next/link";
import { MapPin, Menu } from "lucide-react";

import { HeaderCartArea } from "@/components/cart/header-cart-area";
import { HeaderAuth } from "@/components/layout/header-auth";
import { APP_NAME, MAIN_NAV, ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-6 lg:gap-10">
          <Link href={ROUTES.home} className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
              FF
            </span>{" "}
            <span className="hidden text-lg sm:inline">{APP_NAME}</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            {MAIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <button
          type="button"
          className={cn(
            "md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-input bg-background",
            "hover:bg-accent hover:text-accent-foreground"
          )}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden md:flex flex-1 max-w-md items-center gap-2 mx-4">
          <div className="relative flex w-full items-center">
            <MapPin className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              placeholder="Address search (demo UI)"
              title="Address autocomplete is not wired; Bay Area listings use seeded locations."
              className={cn(
                "h-10 w-full rounded-full border border-input bg-muted/40 pl-10 pr-4 text-sm",
                "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              )}
              readOnly
              aria-readonly
            />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <HeaderCartArea />
          <HeaderAuth />
        </div>
      </div>
      <div className="border-t px-4 py-2 md:hidden">
        <div className="flex gap-4 overflow-x-auto text-sm font-medium text-muted-foreground pb-1">
          {MAIN_NAV.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap hover:text-foreground">
              {item.label}
            </Link>
          ))}
          <Link href={ROUTES.login} className="whitespace-nowrap hover:text-foreground">
            Sign in
          </Link>
          <Link href={ROUTES.signup} className="whitespace-nowrap hover:text-foreground">
            Join
          </Link>
        </div>
      </div>
    </header>
  );
}
