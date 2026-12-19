import { ORDER_PICKER_GRID } from "@/features/admin/orders/constants";

export default function OrderEditSkeleton() {
    return (
        <div
            className="flex flex-col gap-5 lg:flex-row lg:items-start"
            aria-busy="true"
            aria-live="polite"
        >
            <div className="order-last flex min-w-0 flex-1 flex-col gap-4 lg:order-first">
                <div className="flex flex-col gap-2 border-b pb-3">
                    <div className="h-11 animate-pulse rounded-md bg-muted" />
                    <div className="flex gap-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-10 w-24 shrink-0 animate-pulse rounded-md bg-muted"
                            />
                        ))}
                    </div>
                    <div className="h-5 w-40 animate-pulse rounded bg-muted" />
                </div>
                <div className={ORDER_PICKER_GRID}>
                    {Array.from({ length: 8 }).map((_, index) => (
                        <div
                            key={index}
                            className="overflow-hidden rounded-lg border bg-card"
                        >
                            <div className="aspect-square animate-pulse bg-muted" />
                            <div className="flex flex-col gap-2 p-3">
                                <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="mt-1 flex items-center justify-between">
                                    <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                                    <div className="size-7 animate-pulse rounded-full bg-muted" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="order-first flex max-h-[70svh] w-full shrink-0 flex-col overflow-hidden rounded-md border bg-card lg:order-last lg:h-[calc(100svh-6rem)] lg:max-h-none lg:w-96">
                <div className="flex flex-col gap-2 border-b p-4">
                    <div className="h-5 w-32 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-48 animate-pulse rounded bg-muted" />
                </div>
                <div className="flex flex-1 flex-col gap-4 p-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="flex gap-3">
                            <div className="size-16 shrink-0 animate-pulse rounded-md bg-muted" />
                            <div className="flex flex-1 flex-col gap-2">
                                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-9 w-28 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex flex-col gap-3 border-t bg-muted/30 p-4">
                    <div className="h-8 w-full animate-pulse rounded bg-muted" />
                    <div className="h-11 w-full animate-pulse rounded bg-muted" />
                </div>
            </div>
            <span className="sr-only">Loading order...</span>
        </div>
    );
}
