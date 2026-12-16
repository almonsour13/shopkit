import type { Product } from "@/shared/types";
import ProductTile from "@/features/catalog/components/product-tile";
import { ProductGrid } from "@/shared/components/product-grid";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";
import { PackageSearch, TriangleAlert } from "lucide-react";
import ProductGridSkeleton from "@/features/catalog/components/product-grid-skeleton";

type ProductCatalogResultsProps = {
    data: Product[] | undefined;
    isPending: boolean;
    isFetching: boolean;
    isError: boolean;
    hasFilters: boolean;
    onResetFilters: () => void;
    onRetry: () => void;
};

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-5";

export default function ProductCatalogResults({
    data,
    isPending,
    isFetching,
    isError,
    hasFilters,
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
        return (
            <StatusPanel
                icon={PackageSearch}
                title="No products found"
                description="Try a different search or category."
            >
                {hasFilters && (
                    <Button variant="outline" onClick={onResetFilters}>
                        {COMMON_COPY.clearFilters}
                    </Button>
                )}
            </StatusPanel>
        );
    }

    return (
        <ProductGrid
            ariaBusy={isFetching}
            className={cn(GRID, "transition-opacity", isFetching && "opacity-60")}
        >
            {data.map((product) => (
                <ProductTile key={product.id} product={product} />
            ))}
        </ProductGrid>
    );
}
