export default function OrderEditSkeleton() {
    return (
        <div
            className="flex flex-col gap-5 lg:flex-row lg:items-start"
            aria-busy="true"
            aria-live="polite"
        >
            <div className="order-last flex min-w-0 flex-1 flex-col gap-4 lg:order-first">
                <div className="h-11 animate-pulse rounded-md bg-muted" />
                <div className="h-9 w-2/3 animate-pulse rounded-md bg-muted" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div
                            key={index}
                            className="aspect-[4/5] animate-pulse rounded-lg bg-muted"
                        />
                    ))}
                </div>
            </div>
            <div className="order-first h-[32rem] w-full shrink-0 animate-pulse rounded-md bg-muted lg:order-last lg:w-96" />
            <span className="sr-only">Loading order...</span>
        </div>
    );
}
