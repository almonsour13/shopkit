import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

type TableSkeletonProps = {
    label: string;
    rowCount?: number;
    className?: string;
};

export default function TableSkeleton({
    label,
    rowCount = 8,
    className,
}: TableSkeletonProps) {
    return (
        <Skeleton
            className={cn("flex-1 gap-0 overflow-hidden p-0", className)}
            aria-busy="true"
            aria-live="polite"
        >
            <div className="h-10 border-b" />
            {Array.from({ length: rowCount }, (_, index) => (
                <div
                    key={index}
                    className="flex h-16 items-center gap-3 border-b last:border-b-0"
                />
            ))}
            <span className="sr-only">{label}</span>
        </Skeleton>
    );
}
