import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";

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
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : null
            }
        >
            <p>
                {hasFilters
                    ? search
                        ? `No orders match "${search}"`
                        : "No orders match your filters"
                    : COMMON_COPY.noOrdersYet}
            </p>
        </EmptyState>
    );
}
