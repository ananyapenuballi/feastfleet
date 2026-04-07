import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RESTAURANT_SORT, type RestaurantSortKey } from "@/lib/data/restaurants";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SORT_LABELS: Record<RestaurantSortKey, string> = {
  [RESTAURANT_SORT.recommended]: "Recommended",
  [RESTAURANT_SORT.rating]: "Highest rated",
  [RESTAURANT_SORT.delivery]: "Fastest delivery",
  [RESTAURANT_SORT.fee]: "Lowest delivery fee",
};

type Props = {
  cuisines: string[];
  defaultQ?: string;
  defaultCuisine?: string;
  defaultSort?: RestaurantSortKey;
  className?: string;
};

export function RestaurantDiscoveryForm({
  cuisines,
  defaultQ = "",
  defaultCuisine = "",
  defaultSort = RESTAURANT_SORT.recommended,
  className,
}: Props) {
  return (
    <form
      action={ROUTES.restaurants}
      method="get"
      className={cn("flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm md:flex-row md:flex-wrap md:items-end", className)}
    >
      <div className="min-w-[200px] flex-1 space-y-2">
        <label htmlFor="discover-q" className="text-xs font-medium text-muted-foreground">
          Search
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="discover-q"
            name="q"
            type="search"
            placeholder="Restaurant name or cuisine"
            defaultValue={defaultQ}
            className="pl-9"
            autoComplete="off"
          />
        </div>
      </div>
      <div className="w-full min-w-[160px] space-y-2 md:w-48">
        <label htmlFor="discover-cuisine" className="text-xs font-medium text-muted-foreground">
          Cuisine
        </label>
        <select
          id="discover-cuisine"
          name="cuisine"
          defaultValue={defaultCuisine}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          <option value="">All cuisines</option>
          {cuisines.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="w-full min-w-[180px] space-y-2 md:w-56">
        <label htmlFor="discover-sort" className="text-xs font-medium text-muted-foreground">
          Sort by
        </label>
        <select
          id="discover-sort"
          name="sort"
          defaultValue={defaultSort}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
        >
          {(Object.keys(SORT_LABELS) as RestaurantSortKey[]).map((key) => (
            <option key={key} value={key}>
              {SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" className="w-full md:w-auto">
        Apply
      </Button>
    </form>
  );
}
