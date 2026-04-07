import { Skeleton } from "@/components/ui/skeleton";

export function RestaurantsResultsSkeleton() {
  return (
    <>
      <div className="mt-8 rounded-2xl border bg-card p-4">
        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          <Skeleton className="h-10 flex-1 md:min-w-[200px]" />
          <Skeleton className="h-10 w-full md:w-48" />
          <Skeleton className="h-10 w-full md:w-56" />
          <Skeleton className="h-10 w-full md:w-24" />
        </div>
      </div>
      <Skeleton className="mt-6 h-4 w-40" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border bg-card">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="space-y-2 p-4 pt-8">
              <Skeleton className="h-5 w-[85%]" />
              <Skeleton className="h-4 w-[55%]" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
