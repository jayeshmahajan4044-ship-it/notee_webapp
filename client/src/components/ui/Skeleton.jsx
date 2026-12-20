export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-stone-200/80 dark:bg-zinc-800/80 ${className}`}
      aria-hidden="true"
    />
  );
}

export function TaskListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3" aria-label="Loading tasks">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-stone-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-[#161920]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-4 w-48" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
          </div>
          <Skeleton className="mt-2.5 h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}
