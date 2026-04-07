import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Access restricted",
};

export default function UnauthorizedPage() {
  return (
    <div className="container flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight">You can&apos;t open this area</h1>
      <p className="mt-3 text-muted-foreground">
        This path is reserved for another role (for example, restaurant partners or drivers). Sign in with the
        right account, or head back to the customer experience.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href={ROUTES.home}>Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={ROUTES.login}>Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
