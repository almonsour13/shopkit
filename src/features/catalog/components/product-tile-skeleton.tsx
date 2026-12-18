import { cn } from "@/shared/lib/utils";

// New: one loading placeholder for product tiles. The grid, featured and best
// seller sections each had their own copy, and used a square photo box while
// the real tile photo is 3:4, so the page jumped when products loaded.
export default function ProductTileSkeleton({
    className,
}: {
    className?: string;
}) {
    return (
        <div aria-hidden className={cn("flex flex-col gap-3", className)}>
            <div className="aspect-3/4 animate-pulse rounded-lg bg-muted" />
            <div className="flex flex-col gap-2">
                <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted" />
                <div className="h-4 w-4/5 animate-pulse rounded-md bg-muted" />
                <div className="h-6 w-1/4 animate-pulse rounded-md bg-muted" />
            </div>
            <div className="h-11 animate-pulse rounded-md bg-muted" />
        </div>
    );
}
