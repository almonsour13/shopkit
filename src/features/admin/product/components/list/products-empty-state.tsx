import { EmptyState } from "@/shared/components/empty-state";
import { Button } from "@/shared/components/ui/button";
import NewProductLink from "@/features/admin/product/components/list/new-product-link";

type ProductsEmptyStateProps = {
    search: string;
    hasFilters: boolean;
    onClear: () => void;
};

export default function ProductsEmptyState({
    search,
    hasFilters,
    onClear,
}: ProductsEmptyStateProps) {
    return (
        <EmptyState
            action={
                hasFilters ? (
                    <Button variant="outline" onClick={onClear}>
                        Clear filters
                    </Button>
                ) : (
                    <NewProductLink />
                )
            }
        >
            <p>
                {hasFilters
                    ? search
                        ? `No products match "${search}"`
                        : "No products match your filters"
                    : "No products yet"}
            </p>
        </EmptyState>
    );
}
