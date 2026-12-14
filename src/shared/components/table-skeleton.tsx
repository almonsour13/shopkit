import { Skeleton } from "@/shared/components/ui/skeleton";

export default function TableSkeleton() {
    return (
        <Skeleton
            className="flex-1 p-0 gap-0 overflow-hidden"
            aria-busy="true"
            aria-live="polite"
        >
            <div className="h-10 border-b"></div>
            {Array.from({ length: 8 }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-3 h-16 border-b last:border-b-0"
                />
            ))}
            <span className="sr-only">Loading products...</span>
        </Skeleton>
    );
}
