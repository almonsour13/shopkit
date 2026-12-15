import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";

type SalesEmptyStateProps = {
    hasFilters: boolean;
    onClear: () => void;
};

export default function SalesEmptyState({ hasFilters, onClear }: SalesEmptyStateProps) {
    return (
        <EmptyState>
            <p className="text-lg font-medium text-foreground">
                {hasFilters ? "No matching sales" : "No sales yet"}
            </p>
            <p>
                {hasFilters
                    ? "Try a different search."
                    : "Completed point-of-sale transactions will appear here."}
            </p>
            {hasFilters && (
                <Button variant="outline" onClick={onClear}>
                    Clear search
                </Button>
            )}
        </EmptyState>
    );
}
