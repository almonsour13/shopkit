"use client";

import CategoryTabs from "@/features/catalog/components/category-tabs";
import ProductTile from "@/features/catalog/components/product-tile";
import { useCategories } from "@/features/catalog/hooks/use-categories";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { ContentContainer } from "@/shared/components/content-container";
import { PageHeader } from "@/shared/components/page-header";
import { StatusPanel } from "@/shared/components/status-panel";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { cn } from "@/shared/lib/utils";
import {
    ChevronLeft,
    ChevronRight,
    PackageSearch,
    TriangleAlert,
    X,
} from "lucide-react";
import { Suspense } from "react";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-5";
const SKELETON_COUNT = 10;

function ProductGridSkeleton() {
    return (
        <ProductGrid className={GRID} ariaBusy>
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} aria-hidden className="flex flex-col gap-3">
                    <div className="aspect-square animate-pulse rounded-lg bg-muted" />
                    <div className="flex flex-col gap-2">
                        <div className="h-4 w-1/3 animate-pulse rounded-md bg-muted" />
                        <div className="h-4 w-4/5 animate-pulse rounded-md bg-muted" />
                        <div className="h-6 w-1/4 animate-pulse rounded-md bg-muted" />
                    </div>
                    <div className="h-12 animate-pulse rounded-md bg-muted" />
                </div>
            ))}
            <span className="sr-only">{COMMON_COPY.loadingProducts}</span>
        </ProductGrid>
    );
}

function ProductsPage() {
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
    } = useProducts();
    const { data: categories } = useCategories();

    const hasFilters = Boolean(search || category);
    const categoryName = categories?.find((c) => c.slug === category)?.name;

    const resetFilters = () => {
        setSearch("");
        setCategory("");
    };

    const goToPage = (next: number) => {
        setPage(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="py-8 md:py-12">
            <ContentContainer className="flex flex-col gap-6">
                <PageHeader
                    title={categoryName ?? "Products"}
                    description="Browse our fishing gear, add items to your order and send it to us on Messenger."
                />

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
                                className="h-8 text-muted-foreground"
                                onClick={resetFilters}
                            >
                                <X className="size-4" aria-hidden />
                                {COMMON_COPY.clearFilters}
                            </Button>
                        )}
                    </div>
                </div>

                {/* results */}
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
                            {COMMON_COPY.tryAgain}
                        </Button>
                    </StatusPanel>
                ) : !data || data.length === 0 ? (
                    <StatusPanel
                        icon={PackageSearch}
                        title="No products found"
                        description="Try a different search or category."
                    >
                        {hasFilters && (
                            <Button variant="outline" onClick={resetFilters}>
                                {COMMON_COPY.clearFilters}
                            </Button>
                        )}
                    </StatusPanel>
                ) : (
                    <ProductGrid
                        ariaBusy={isFetching}
                        className={cn(
                            GRID,
                            "transition-opacity",
                            isFetching && "opacity-60",
                        )}
                    >
                        {data.map((product) => (
                            <ProductTile key={product.id} product={product} />
                        ))}
                    </ProductGrid>
                )}

                {/* pagination */}
                {!isError && meta && meta.totalPages > 1 && (
                    <nav
                        aria-label="Pagination"
                        className="flex w-full items-center justify-between gap-4 border-t pt-6"
                    >
                        <Button
                            variant="outline"
                            size="xl"
                            disabled={page <= 1 || isFetching}
                            onClick={() => goToPage(page - 1)}
                        >
                            <ChevronLeft className="size-4" aria-hidden />
                            <span className="hidden sm:inline">Previous</span>
                            <span className="sr-only sm:hidden">Previous</span>
                        </Button>
                        <span className="text-sm tabular-nums text-muted-foreground">
                            Page{" "}
                            <span className="font-semibold text-foreground">
                                {meta.page}
                            </span>{" "}
                            of {meta.totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="xl"
                            disabled={page >= meta.totalPages || isFetching}
                            onClick={() => goToPage(page + 1)}
                        >
                            <span className="hidden sm:inline">Next</span>
                            <span className="sr-only sm:hidden">Next</span>
                            <ChevronRight className="size-4" aria-hidden />
                        </Button>
                    </nav>
                )}
            </ContentContainer>
        </div>
    );
}

export default function ProductCatalog() {
    return (
        <Suspense
            fallback={
                <div className="py-8 md:py-12">
                    <ContentContainer>
                        <ProductGridSkeleton />
                    </ContentContainer>
                </div>
            }
        >
            <ProductsPage />
        </Suspense>
    );
}
