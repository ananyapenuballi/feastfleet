import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="container flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-3 text-muted-foreground">
        The link may be wrong, or this content was removed. If you were tracking an order, open your orders list
        and try again.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href={ROUTES.home}>Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={ROUTES.restaurants}>Restaurants</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={ROUTES.orders}>Your orders</Link>
        </Button>
      </div>
    </div>
  );
}
