import Link from "next/link";

import { APP_NAME, ROUTES } from "@/lib/constants";

const footerLinks = {
  discover: [
    { href: ROUTES.restaurants, label: "Restaurants" },
    { href: ROUTES.favorites, label: "Favorites" },
    { href: ROUTES.offers, label: "Offers" },
    { href: ROUTES.search, label: "Search" },
  ],
  demo: [{ href: `${ROUTES.login}#demo-accounts`, label: "Demo sign-in hints" }],
} as const;

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container max-w-screen-2xl px-4 py-12 md:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
                FF
              </span>
              {APP_NAME}
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Premium multi-vendor delivery. Order from local favorites with live tracking and transparent fees.
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold">Discover</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {footerLinks.discover.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold">Developers</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {footerLinks.demo.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Portfolio demo — see README for setup, deploy checklist, and walkthrough.
            </p>
          </div>
        </div>
        <div className="mt-12 border-t pt-8 text-center text-sm text-muted-foreground sm:text-left">
          <span>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
