"use client";

import ContentContainer from "@/shared/components/content-container";
import { ProductFilters } from "@/features/catalog/components/product-filters";
import { ProductTile } from "@/features/catalog/components/product-tile";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { useCategories } from "@/features/catalog/hooks/use-categories";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { cn } from "@/shared/lib/utils";
import { PackageSearch, TriangleAlert } from "lucide-react";
import { Suspense } from "react";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 xl:grid-cols-4";
const SKELETON_COUNT = 8;

function ProductGridSkeleton() {
    return (
        <div className={GRID} aria-hidden>
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} className="flex flex-col gap-3">
                    <Card className="aspect-3/4 animate-pulse bg-muted ring-0 md:aspect-square" />
                    <div className="space-y-2">
                        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                        <div className="h-5 w-1/4 animate-pulse rounded bg-muted" />
                    </div>
                    <div className="h-12 animate-pulse rounded-md bg-muted" />
                </div>
            ))}
        </div>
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
        <div className="px-4 py-6 md:py-8">
            <ContentContainer className="flex flex-col gap-6">
                <header className="space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">
                        Products
                    </h1>
                    <p className="text-muted-foreground">
                        Browse our fishing gear, add items to your order and
                        send it to us on Messenger.
                    </p>
                </header>

                <div className="space-y-2">
                    <ProductFilters
                        search={search}
                        onSearchChange={setSearch}
                        category={category}
                        onCategoryChange={setCategory}
                        categories={categories}
                        onReset={resetFilters}
                    />

                    {meta && !isPending && !isError && (
                        <p
                            className="text-sm text-muted-foreground"
                            aria-live="polite"
                        >
                            <span className="font-medium text-foreground">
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
                            {categoryName && (
                                <>
                                    {" "}
                                    in{" "}
                                    <span className="font-medium text-foreground">
                                        {categoryName}
                                    </span>
                                </>
                            )}
                        </p>
                    )}
                </div>

                {/* results */}
                {isPending ? (
                    <ProductGridSkeleton />
                ) : isError ? (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
                        <TriangleAlert
                            className="size-10 text-destructive"
                            aria-hidden
                        />
                        <p className="text-lg font-semibold">
                            We couldn&apos;t load products
                        </p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Check your connection and try again.
                        </p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : !data || data.length === 0 ? (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
                        <PackageSearch
                            className="size-10 text-muted-foreground"
                            aria-hidden
                        />
                        <p className="text-lg font-semibold">
                            No products found
                        </p>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Try a different search or category.
                        </p>
                        {hasFilters && (
                            <Button variant="outline" onClick={resetFilters}>
                                Clear filters
                            </Button>
                        )}
                    </div>
                ) : (
                    <div
                        aria-busy={isFetching}
                        className={cn(
                            GRID,
                            "transition-opacity",
                            isFetching && "opacity-60",
                        )}
                    >
                        {data.map((product) => (
                            <ProductTile key={product.id} product={product} />
                        ))}
                    </div>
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
                            disabled={page <= 1}
                            onClick={() => goToPage(page - 1)}
                        >
                            Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                            Page{" "}
                            <span className="font-medium text-foreground">
                                {meta.page}
                            </span>{" "}
                            of {meta.totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="xl"
                            disabled={page >= meta.totalPages}
                            onClick={() => goToPage(page + 1)}
                        >
                            Next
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
                <div className="px-4 py-6 md:py-8">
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
