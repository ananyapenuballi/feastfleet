import { Skeleton } from "@/components/ui/skeleton";

export default function RestaurantOrderDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-6 w-40" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
