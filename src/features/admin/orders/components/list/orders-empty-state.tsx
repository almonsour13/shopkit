import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";

type OrdersEmptyStateProps = {
    search: string;
    hasFilters: boolean;
    onClear: () => void;
};

export default function OrdersEmptyState({
    search,
    hasFilters,
    onClear,
}: OrdersEmptyStateProps) {
    return (
        <EmptyState
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        Clear filters
                    </Button>
                ) : null
            }
        >
            <p>
                {hasFilters
                    ? search
                        ? `No orders match "${search}"`
                        : "No orders match your filters"
                    : "No orders yet"}
            </p>
        </EmptyState>
    );
}
