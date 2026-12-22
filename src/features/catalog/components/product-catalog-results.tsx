import ProductGridSkeleton from "@/features/catalog/components/product-grid-skeleton";
import ProductTile from "@/features/catalog/components/product-tile";
import { CATALOG_GRID } from "@/features/catalog/constants";
import { AskOnMessengerLink } from "@/shared/components/ask-on-messenger-link";
import { ProductGrid } from "@/shared/components/product-grid";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { buildSearchQuestion } from "@/shared/lib/messenger";
import { cn } from "@/shared/lib/utils";
import type { Product } from "@/shared/types";
import { PackageSearch, TriangleAlert } from "lucide-react";

type ProductCatalogResultsProps = {
    data: Product[] | undefined;
    isPending: boolean;
    isFetching: boolean;
    isError: boolean;
    hasFilters: boolean;
    searchValue: string;
    onResetFilters: () => void;
    onRetry: () => void;
};

export default function ProductCatalogResults({
    data,
    isPending,
    isFetching,
    isError,
    hasFilters,
    searchValue,
    onResetFilters,
    onRetry,
}: ProductCatalogResultsProps) {
    if (isPending) return <ProductGridSkeleton />;

    if (isError) {
        return (
            <StatusPanel
                icon={TriangleAlert}
                tone="destructive"
                title="We couldn't load products"
                description="Check your connection and try again."
            >
                <Button variant="outline" onClick={onRetry}>
                    {COMMON_COPY.tryAgain}
                </Button>
            </StatusPanel>
        );
    }

    if (!data || data.length === 0) {
        // Echo the applied term so shoppers can tell what returned no matches.
        const emptyDescription = searchValue
            ? `No products match “${searchValue}”. Try another search or category.`
            : "Try a different search or category.";
        return (
            <StatusPanel
                icon={PackageSearch}
                title="No products found"
                description={emptyDescription}
            >
                <div className="flex flex-col items-center gap-2 sm:flex-row">
                    {hasFilters && (
                        <Button variant="outline" onClick={onResetFilters}>
                            {COMMON_COPY.clearFilters}
                        </Button>
                    )}
                    {searchValue && (
                        <AskOnMessengerLink
                            label="Can't find it? Message us"
                            message={buildSearchQuestion(searchValue)}
                        />
                    )}
                </div>
            </StatusPanel>
        );
    }

    return (
        <ProductGrid
            ariaBusy={isFetching}
            className={cn(
                CATALOG_GRID,
                "transition-opacity",
                isFetching && "opacity-60",
            )}
        >
            {data.map((product) => (
                <ProductTile key={product.id} product={product} />
            ))}
        </ProductGrid>
    );
}
