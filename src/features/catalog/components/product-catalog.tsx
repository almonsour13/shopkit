"use client";

import CategoryTabs from "@/features/catalog/components/category-tabs";
import ProductTile from "@/features/catalog/components/product-tile";
import { useCategories } from "@/features/catalog/hooks/use-categories";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { ContentContainer } from "@/shared/components/content-container";
import { ProductGrid } from "@/shared/components/product-grid";
import { SearchInput } from "@/shared/components/search-input";
import { Button } from "@/shared/components/ui/button";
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
                    <div className="space-y-2">
                        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                        <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                        <div className="h-5 w-1/4 animate-pulse rounded bg-muted" />
                    </div>
                    <div className="h-12 animate-pulse rounded-md bg-muted" />
                </div>
            ))}
            <span className="sr-only">Loading products...</span>
        </ProductGrid>
    );
}

function StatusPanel({
    icon: Icon,
    title,
    description,
    children,
    tone = "muted",
}: {
    icon: typeof PackageSearch;
    title: string;
    description: string;
    children?: React.ReactNode;
    tone?: "muted" | "destructive";
}) {
    return (
        <div
            role={tone === "destructive" ? "alert" : undefined}
            className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-16 text-center"
        >
            <span
                className={cn(
                    "flex size-14 items-center justify-center rounded-full",
                    tone === "destructive"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-muted text-muted-foreground",
                )}
            >
                <Icon className="size-6" aria-hidden />
            </span>
            <div className="space-y-1">
                <p className="text-lg font-semibold">{title}</p>
                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                    {description}
                </p>
            </div>
            {children}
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
        <div className="px-4 py-8 md:py-12">
            <ContentContainer className="flex flex-col gap-6">
                <header className="space-y-2">
                    <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                        {categoryName ?? "Products"}
                    </h1>
                    <p className="max-w-2xl text-muted-foreground">
                        Browse our fishing gear, add items to your order and
                        send it to us on Messenger.
                    </p>
                </header>

                <div className="space-y-2">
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
                                Clear filters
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
                            Try again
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
                                Clear filters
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
                <div className="px-4 py-8 md:py-12">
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
