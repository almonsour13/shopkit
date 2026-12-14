export default function FormSkeleton() {
    return (
        <div
            className="flex flex-col gap-4 md:flex-row"
            aria-busy="true"
            aria-live="polite"
        >
            <div className="aspect-square flex-1 animate-pulse rounded-lg bg-muted" />
            <div className="flex flex-2 flex-col gap-4">
                <div className="h-56 animate-pulse rounded-xl bg-muted" />
                <div className="h-40 animate-pulse rounded-xl bg-muted" />
            </div>
            <span className="sr-only">Loading product...</span>
        </div>
    );
}
