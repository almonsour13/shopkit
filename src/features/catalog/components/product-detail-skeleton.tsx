export default function ProductDetailSkeleton() {
    return (
        <div className="flex flex-col gap-8 md:flex-row md:gap-12" aria-hidden>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="aspect-square animate-pulse rounded-xl bg-muted" />
                <div className="flex gap-2">
                    {Array.from({ length: 4 }, (_, index) => (
                        <div
                            key={index}
                            className="size-16 animate-pulse rounded-md bg-muted"
                        />
                    ))}
                </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-5">
                <div className="flex flex-col gap-2">
                    <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                    <div className="h-8 w-3/4 animate-pulse rounded-md bg-muted" />
                </div>
                <div className="h-10 w-40 animate-pulse rounded-md bg-muted" />
                <div className="h-24 w-full animate-pulse rounded-md bg-muted" />
                <div className="h-40 w-full animate-pulse rounded-xl bg-muted" />
            </div>
        </div>
    );
}
