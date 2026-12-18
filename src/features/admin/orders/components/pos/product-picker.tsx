"use client";

import PosProductTile from "@/features/admin/orders/components/pos/pos-product-tile";
import { usePosCart } from "@/features/admin/orders/hooks/use-pos-cart";
import CategoryTabs from "@/features/catalog/components/category-tabs";
import ProductCatalogPagination from "@/features/catalog/components/product-catalog-pagination";
import ProductGridSkeleton from "@/features/catalog/components/product-grid-skeleton";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { api } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import type { Paginated, Product } from "@/shared/types";
import { PackageSearch, TriangleAlert, X } from "lucide-react";
import { useMemo, useState, type KeyboardEvent } from "react";
import { toast } from "sonner";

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
    const [isLookingUp, setIsLookingUp] = useState(false);

    const resetFilters = () => {
        setSearch("");
        setCategory("");
    };
    const hasFilters = Boolean(searchValue || category);

    // One lookup per render instead of a list scan for every tile.
    const quantities = useMemo(
        () => new Map(cart.lines.map((l) => [l.product.id, l.quantity])),
        [cart.lines],
    );

    // New: press Enter in the search box to add a product without clicking.
    // An exact SKU match (a barcode scanner types the SKU and presses Enter)
    // or a single result is added to the order. The search is repeated here
    // instead of reading the list on screen, because the list updates after a
    // short typing delay and a scanner presses Enter immediately.
    const addFromSearch = async (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key !== "Enter") return;
        event.preventDefault();

        const term = search.trim();
        if (!term || isLookingUp) return;

        setIsLookingUp(true);
        try {
            const { data: found } = await api.get<Paginated<Product>>(
                "/api/products",
                { params: { search: term, inStock: true, limit: 10 } },
            );
            const exact = found.items.find(
                (p) => p.sku.toLowerCase() === term.toLowerCase(),
            );
            const match =
                exact ?? (found.items.length === 1 ? found.items[0] : null);

            if (match) {
                cart.add(match);
                setSearch("");
                toast.success(`${match.name} added to the order`, {
                    id: "pos-search-add",
                });
            } else if (found.items.length === 0) {
                toast.error(`No in-stock product matches "${term}"`, {
                    id: "pos-search-add",
                });
            } else {
                toast.info(
                    `${found.items.length} products match "${term}". Pick one below.`,
                    { id: "pos-search-add" },
                );
            }
        } catch {
            toast.error("Couldn't search products. Try again.", {
                id: "pos-search-add",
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
                    onSearchChange={setSearch}
                    onKeyDown={addFromSearch}
                    label="Search products or enter a SKU"
                    placeholder="Search products, or enter a SKU and press Enter"
                    className="md:w-full"
                />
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
                    <Button variant="outline" onClick={() => refetch()}>
                        Try again
                    </Button>
                </StatusPanel>
            ) : data?.length ? (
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
