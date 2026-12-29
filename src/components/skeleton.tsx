import { cn } from '@/lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <span className={cn('skeleton block', className)} aria-hidden="true" />;
}

/** Placeholder while an app's code downloads. */
export function AppSkeleton() {
  return (
    <div className="grid gap-4 p-7" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-52" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-3/5" />
      <div className="mt-3 grid grid-cols-2 gap-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-36" />
      </div>
    </div>
  );
}
