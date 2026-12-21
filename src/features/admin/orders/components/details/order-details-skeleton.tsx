import { Skeleton } from "@/shared/components/ui/skeleton";

export default function OrderDetailsSkeleton() {
    return (
        <div
            className="flex flex-col gap-4 lg:flex-row"
            aria-busy="true"
            aria-live="polite"
        >
            <Skeleton className="h-80 min-w-0 flex-2" />
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                <Skeleton className="h-40" />
                <Skeleton className="h-32" />
            </div>
            <span className="sr-only">Loading order...</span>
        </div>
    );
}
