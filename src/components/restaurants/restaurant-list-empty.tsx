import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

type Props = {
  hasFilters: boolean;
};

export function RestaurantListEmpty({ hasFilters }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <SearchX className="h-7 w-7 text-muted-foreground" />
      </div>
      <h2 className="mt-4 text-lg font-semibold">No restaurants match</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {hasFilters ?
          "Try another search, cuisine, or sort option — or browse the full list."
        : "There are no active restaurants in the database yet. Run the seed script."}
      </p>
      {hasFilters ?
        <Button asChild className="mt-6">
          <Link href={ROUTES.restaurants}>Clear filters</Link>
        </Button>
      : null}
    </div>
  );
}
