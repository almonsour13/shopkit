"use client";

import PosProductTile from "@/features/admin/orders/components/pos/pos-product-tile";
import {
    CategoryTabs,
    ProductCatalogPagination,
    ProductGridSkeleton,
} from "@/features/catalog";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import type { PageMeta, Product } from "@/shared/types";
import { PackageSearch, TriangleAlert, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { toast } from "sonner";

type OrderProductPickerProps = {
    data: Product[] | undefined;
    meta: PageMeta | undefined;
    page: number;
    search: string;
    searchValue: string;
    category: string;
    quantities: Map<string, number>;
    isPending: boolean;
    isFetching: boolean;
    isError: boolean;
    toastId: string;
    onSearchChange: (value: string) => void;
    onCategoryChange: (value: string) => void;
    onPageChange: (page: number) => void;
    onRetry: () => void;
    onAdd: (product: Product) => void;
    lookupProducts: (term: string) => Promise<Product[]>;
};

export default function OrderProductPicker({
    data,
    meta,
    page,
    search,
    searchValue,
    category,
    quantities,
    isPending,
    isFetching,
    isError,
    toastId,
    onSearchChange,
    onCategoryChange,
    onPageChange,
    onRetry,
    onAdd,
    lookupProducts,
}: OrderProductPickerProps) {
    const [isLookingUp, setIsLookingUp] = useState(false);
    const hasFilters = Boolean(searchValue || category);

    const resetFilters = () => {
        onSearchChange("");
        onCategoryChange("");
    };

    // Press Enter in the search box to add a product without clicking. An
    // exact SKU match (a barcode scanner types the SKU and presses Enter) or a
    // single result is added to the order. The search is repeated here instead
    // of reading the list on screen, because the list updates after a short
    // typing delay and a scanner presses Enter immediately.
    const addFromSearch = async (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Enter") return;
        event.preventDefault();

        const term = search.trim();
        if (!term || isLookingUp) return;

        setIsLookingUp(true);
        try {
            const found = await lookupProducts(term);
            const exact = found.find(
                (product) => product.sku.toLowerCase() === term.toLowerCase(),
            );
            const match = exact ?? (found.length === 1 ? found[0] : null);

            if (match) {
                onAdd(match);
                onSearchChange("");
                toast.success(`${match.name} added to the order`, {
                    id: toastId,
                });
            } else if (found.length === 0) {
                toast.error(`No in-stock product matches "${term}"`, {
                    id: toastId,
                });
            } else {
                toast.info(
                    `${found.length} products match "${term}". Pick one below.`,
                    { id: toastId },
                );
            }
        } catch {
            toast.error("Couldn't search products. Try again.", {
                id: toastId,
            });
        } finally {
            setIsLookingUp(false);
        }
    };

    return (
        <section className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <SearchInput
                    search={search}
                    onSearchChange={onSearchChange}
                    onKeyDown={addFromSearch}
                    label="Search products or enter a SKU"
                    placeholder="Search products, or enter a SKU and press Enter"
                    className="md:w-full"
                />
                <CategoryTabs value={category} onChange={onCategoryChange} />
                <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                    {meta && !isPending && !isError ? (
                        <p
                            className="text-sm text-muted-foreground"
                            aria-live="polite"
                        >
                            <span className="font-semibold tabular-nums text-foreground">
                                {meta.total}
                            </span>{" "}
                            {meta.total === 1 ? "product" : "products"} in stock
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
                    <Button type="button" variant="outline" onClick={onRetry}>
                        Try again
                    </Button>
                </StatusPanel>
            ) : data?.length ? (
                <>
                    <ProductGrid
                        ariaBusy={isFetching}
                        className={cn(
                            // denser than the storefront grid: more products per screen at the counter
                            // md and lg are set too because ProductGrid has its own defaults for them
                            "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4",
                            isFetching && "opacity-60",
                        )}
                    >
                        {data.map((product) => (
                            <PosProductTile
                                key={product.id}
                                product={product}
                                quantity={quantities.get(product.id) ?? 0}
                                onSelect={onAdd}
                            />
                        ))}
                    </ProductGrid>

                    {meta && (
                        <ProductCatalogPagination
                            meta={meta}
                            page={page}
                            isFetching={isFetching}
                            onPageChange={onPageChange}
                        />
                    )}
                </>
            ) : (
                <StatusPanel
                    icon={PackageSearch}
                    title="No products found"
                    description="Try a different search or category."
                >
                    {hasFilters && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={resetFilters}
                        >
                            Clear filters
                        </Button>
                    )}
                </StatusPanel>
            )}
        </section>
    );
}
