import { Skeleton } from "@/components/ui/skeleton";

export const MovieCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-[450px] w-full rounded-lg animate-pulse" />
      <Skeleton className="h-6 w-3/4 animate-pulse" />
      <Skeleton className="h-4 w-1/2 animate-pulse" />
    </div>
  );
};
