"use client";

import { useAdminSidebar } from "@/features/admin/components/admin-sidebar-provider";
import { ORDER_PICKER_GRID } from "@/features/admin/orders/constants";
import PosProductTile from "@/features/admin/pos/components/pos-product-tile";
import { CategoryTabs, ProductCatalogPagination } from "@/features/catalog";
import { EmptyState } from "@/shared/components/empty-state";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { orderOptionKey } from "@/shared/lib/variants";
import { cn } from "@/shared/lib/utils";
import type { PageMeta, Product } from "@/shared/types";
import { TriangleAlert, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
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

// Matches the compact tile so the grid doesn't jump when products load.
function OrderProductGridSkeleton({ className }: { className?: string }) {
    return (
        <div className={cn(ORDER_PICKER_GRID, className)} aria-busy="true">
            {Array.from({ length: 8 }).map((_, index) => (
                <div
                    key={index}
                    className="overflow-hidden rounded-lg border bg-card"
                >
                    <div className="aspect-square animate-pulse bg-muted" />
                    <div className="flex flex-col gap-2 p-3">
                        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
                        <div className="mt-1 flex items-center justify-between">
                            <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                            <div className="size-7 animate-pulse rounded-full bg-muted" />
                        </div>
                    </div>
                </div>
            ))}
            <span className="sr-only">Loading products...</span>
        </div>
    );
}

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
    const sectionRef = useRef<HTMLElement>(null);
    const hasFilters = Boolean(searchValue || category);
    const { isCollapsed } = useAdminSidebar();
    const resetFilters = () => {
        onSearchChange("");
        onCategoryChange("");
    };

    // The admin content scrolls inside its own viewport, so the shared
    // pagination's window.scrollTo does nothing here. Bring the picker back
    // to the top instead, where the sticky search bar sits.
    const changePage = (next: number) => {
        onPageChange(next);
        sectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
        });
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
                (product) =>
                    product.sku?.toLowerCase() === term.toLowerCase(),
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
        <section
            ref={sectionRef}
            className="flex min-w-0 flex-1 flex-col gap-4"
        >
            {/* Stays at the top of the scroll area so search and categories
                are always one tap away while browsing a long grid. */}
            <div className="-mx-4 flex flex-col gap-2 bg-background px-4">
                <SearchInput
                    search={search}
                    onSearchChange={onSearchChange}
                    onKeyDown={addFromSearch}
                    label="Search products or enter a SKU"
                    placeholder="Search products, or enter a SKU and press Enter"
                    className="w-full md:max-w-full"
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
                            {meta.total === 1 ? "item" : "items"} in stock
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
                <OrderProductGridSkeleton
                    className={cn(
                        ORDER_PICKER_GRID,
                        isCollapsed && "2xl:grid-cols-5",
                    )}
                />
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
                            ORDER_PICKER_GRID,
                            isCollapsed && "2xl:grid-cols-5",
                            isFetching && "opacity-60",
                        )}
                    >
                        {data.map((product) => (
                            <PosProductTile
                                key={orderOptionKey(product)}
                                product={product}
                                quantity={
                                    quantities.get(orderOptionKey(product)) ?? 0
                                }
                                onSelect={onAdd}
                            />
                        ))}
                    </ProductGrid>

                    {meta && (
                        <ProductCatalogPagination
                            meta={meta}
                            page={page}
                            isFetching={isFetching}
                            onPageChange={changePage}
                        />
                    )}
                </>
            ) : (
                <EmptyState
                    title="No products found"
                    description="Try a different search or category."
                    action={
                        hasFilters ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilters}
                            >
                                Clear filters
                            </Button>
                        ) : undefined
                    }
                />
            )}
        </section>
    );
}
