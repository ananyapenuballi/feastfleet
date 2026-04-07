import { Skeleton } from "@/components/ui/skeleton";

export default function RestaurantDetailLoading() {
  return (
    <div>
      <Skeleton className="aspect-[21/9] w-full max-h-[320px] rounded-none md:max-h-[380px]" />
      <div className="container max-w-screen-2xl px-4 py-8 md:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex gap-4">
            <Skeleton className="h-20 w-20 shrink-0 rounded-xl md:h-24 md:w-24" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
          <Skeleton className="h-24 w-full max-w-sm rounded-xl" />
        </div>
        <div className="mt-12 space-y-8">
          <Skeleton className="h-8 w-48" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4 rounded-xl border p-4">
              <Skeleton className="h-24 w-24 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
