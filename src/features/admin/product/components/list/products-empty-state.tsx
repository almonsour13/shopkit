import { Button } from "@/shared/components/ui/button";
import NewProductLink from "./new-product-link";

export default function ProductsEmptyState({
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
                        ? `No products match "${search}"`
                        : "No products match your filters"
                    : "No products yet"}
            </p>
            {hasFilters ? (
                <Button variant="outline" onClick={onClear}>
                    Clear filters
                </Button>
            ) : (
                <NewProductLink />
            )}
        </div>
    );
}
