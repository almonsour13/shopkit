"use client";

import { usePosCart } from "@/features/admin/orders/hooks/use-pos-cart";
import { ProductPickerTile } from "@/features/catalog";
import CategoryTabs from "@/features/catalog/components/category-tabs";
import ProductCatalogPagination from "@/features/catalog/components/product-catalog-pagination";
import ProductGridSkeleton from "@/features/catalog/components/product-grid-skeleton";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { PackageSearch, TriangleAlert, X } from "lucide-react";

type ProductPickerProps = {
    cart: ReturnType<typeof usePosCart>;
};

export default function ProductPicker({ cart }: ProductPickerProps) {
    const {
        data,
        meta,
        page,
        setPage,
        search,
        searchValue,
        setSearch,
        category,
        setCategory,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useProducts({ inStock: true });

    const resetFilters = () => {
        setSearch("");
        setCategory("");
    };
    const hasFilters = Boolean(searchValue || category);

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <SearchInput search={search} onSearchChange={setSearch} />
                <CategoryTabs value={category} onChange={setCategory} />
                <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                    {meta && !isPending && !isError ? (
                        <p
                            className="text-sm text-muted-foreground"
                            aria-live="polite"
                        >
                            <span className="font-semibold tabular-nums text-foreground">
                                {meta.total}
                            </span>{" "}
                            {meta.total === 1 ? "product" : "products"}
                            {searchValue && (
                                <>
                                    {" "}
                                    for{" "}
                                    <span className="font-medium text-foreground">
                                        &ldquo;{searchValue}&rdquo;
                                    </span>
                                </>
                            )}
                        </p>
                    ) : (
                        <span />
                    )}
                    {hasFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={resetFilters}
                        >
                            <X aria-hidden />
                            Clear filters
                        </Button>
                    )}
                </div>
            </div>

            {isPending ? (
                <ProductGridSkeleton />
            ) : isError ? (
                <StatusPanel
                    icon={TriangleAlert}
                    tone="destructive"
                    title="We couldn't load products"
                    description="Check your connection and try again."
                >
                    <Button variant="outline" onClick={() => refetch()}>
                        Try again
                    </Button>
                </StatusPanel>
            ) : data?.length ? (
                <ProductGrid
                    ariaBusy={isFetching}
                    className={cn(
                        "grid grid-cols-2 gap-x-2 md:gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-3",
                        isFetching && "opacity-60",
                    )}
                >
                    {data.map((product) => (
                        <ProductPickerTile
                            key={product.id}
                            product={product}
                            quantity={
                                cart.lines.find(
                                    (line) => line.product.id === product.id,
                                )?.quantity ?? 0
                            }
                            onSelect={cart.add}
                        />
                    ))}
                </ProductGrid>
            ) : (
                <StatusPanel
                    icon={PackageSearch}
                    title="No products found"
                    description="Try a different search or category."
                >
                    {hasFilters && (
                        <Button variant="outline" onClick={resetFilters}>
                            Clear filters
                        </Button>
                    )}
                </StatusPanel>
            )}

            {!isError && meta && (
                <ProductCatalogPagination
                    meta={meta}
                    page={page}
                    isFetching={isFetching}
                    onPageChange={setPage}
                />
            )}
        </section>
    );
}
