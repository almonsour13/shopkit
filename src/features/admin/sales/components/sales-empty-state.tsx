import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";

type SalesEmptyStateProps = {
    hasFilters: boolean;
    onClear: () => void;
};

export default function SalesEmptyState({
    hasFilters,
    onClear,
}: SalesEmptyStateProps) {
    return (
        <EmptyState
            title={hasFilters ? "No matching sales" : "No sales yet"}
            description={
                hasFilters
                    ? "Try a different search or clear your filters."
                    : "Completed online and walk-in orders will appear here."
            }
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                ) : undefined
            }
        />
    );
}
