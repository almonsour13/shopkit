import { Button } from "@/shared/components/ui/button";

export default function OrdersEmptyState({
    search,
    hasFilters,
    onClear,
}: {
    search: string;
    hasFilters: boolean;
    onClear: () => void;
}) {
    return (
        <div className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
            <p>
                {hasFilters
                    ? search
                        ? `No orders match "${search}"`
                        : "No orders match your filters"
                    : "No orders yet"}
            </p>
            {hasFilters && (
                <Button variant="outline" onClick={onClear}>
                    Clear filters
                </Button>
            )}
        </div>
    );
}
