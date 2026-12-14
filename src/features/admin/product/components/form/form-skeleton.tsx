import { Skeleton } from "@/shared/components/ui/skeleton";

export default function FormSkeleton() {
    return (
        <div
            className="flex flex-col gap-4 md:flex-row"
            aria-busy="true"
            aria-live="polite"
        >
            <Skeleton className="aspect-square flex-1" />
            <div className="flex flex-2 flex-col gap-4">
                <Skeleton className="h-56 " />
                <Skeleton className="h-40 " />
            </div>
            <span className="sr-only">Loading product...</span>
        </div>
    );
}
