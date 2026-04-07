import { Skeleton } from "@/components/ui/skeleton";

export default function RestaurantsLoading() {
  return (
    <div className="container max-w-screen-2xl px-4 py-10 md:px-6 md:py-14">
      <Skeleton className="h-10 w-64 max-w-full" />
      <Skeleton className="mt-2 h-5 w-96 max-w-full" />
      <div className="mt-8 rounded-2xl border bg-card p-4">
        <div className="flex flex-col gap-4 md:flex-row md:flex-wrap">
          <Skeleton className="h-10 flex-1 md:min-w-[200px]" />
          <Skeleton className="h-10 w-full md:w-48" />
          <Skeleton className="h-10 w-full md:w-56" />
          <Skeleton className="h-10 w-full md:w-24" />
        </div>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border bg-card">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="space-y-2 p-4 pt-8">
              <Skeleton className="h-5 w-[85%]" />
              <Skeleton className="h-4 w-[50%]" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
