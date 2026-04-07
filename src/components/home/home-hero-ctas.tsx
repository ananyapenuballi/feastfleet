"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

export function HomeHeroCtas() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
        <div className="h-11 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-11 w-40 animate-pulse rounded-md bg-muted" />
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
        <Button size="lg" asChild>
          <Link href={ROUTES.restaurants}>
            Browse restaurants
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href={ROUTES.orders}>Your orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
      <Button size="lg" asChild>
        <Link href={ROUTES.restaurants}>
          Browse restaurants
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
      <Button size="lg" variant="outline" asChild>
        <Link href={ROUTES.signup}>Create an account</Link>
      </Button>
    </div>
  );
}
