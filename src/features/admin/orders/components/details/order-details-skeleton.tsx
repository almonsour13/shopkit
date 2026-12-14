export default function OrderDetailsSkeleton() {
    return (
        <div
            className="flex flex-col gap-4 lg:flex-row"
            aria-busy="true"
            aria-live="polite"
        >
            <div className="h-80 min-w-0 flex-2 animate-pulse rounded-md bg-muted" />
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div className="h-40 animate-pulse rounded-md bg-muted" />
                <div className="h-32 animate-pulse rounded-md bg-muted" />
            </div>
            <span className="sr-only">Loading order...</span>
        </div>
    );
}
