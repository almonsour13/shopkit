"use client";

import CategoryTabs from "@/features/catalog/components/category-tabs";
import ProductCatalogPagination from "@/features/catalog/components/product-catalog-pagination";
import ProductCatalogResults from "@/features/catalog/components/product-catalog-results";
import ProductGridSkeleton from "@/features/catalog/components/product-grid-skeleton";
import ProductSortSelect from "@/features/catalog/components/product-sort-select";
import { useCategories } from "@/features/catalog/hooks/use-categories";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { ContentContainer } from "@/shared/components/content-container";
import { PageHeader } from "@/shared/components/page-header";
import { SearchInput } from "@/shared/components/search-input";
import { Section } from "@/shared/components/section";
import { Button } from "@/shared/components/ui/button";
import { Switch } from "@/shared/components/ui/switch";
import { COMMON_COPY } from "@/shared/lib/copy";
import { X } from "lucide-react";
import { Suspense } from "react";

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
        sort,
        setSort,
        inStockOnly,
        setInStockOnly,
        hasFilters,
        reset,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useProducts();
    const { data: categories } = useCategories();

    const categoryName = categories?.find((c) => c.slug === category)?.name;

    // Clears the search box too, and the "in stock only" switch.
    const resetFilters = reset;

    return (
        <Section className="py-8 sm:py-12 pb-16 md:pb-24">
            <ContentContainer className="flex flex-col gap-6">
                <PageHeader
                    title={categoryName ?? "Products"}
                    description="Browse our products, add items to your order and send it to us on Messenger."
                />

                <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center">
                        <SearchInput
                            search={search}
                            onSearchChange={setSearch}
                        />
                        <ProductSortSelect value={sort} onChange={setSort} />
                        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm md:ml-auto">
                            <Switch
                                checked={inStockOnly}
                                onCheckedChange={setInStockOnly}
                            />
                            In stock only
                        </label>
                    </div>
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

                <ProductCatalogResults
                    data={data}
                    isPending={isPending}
                    isFetching={isFetching}
                    isError={isError}
                    hasFilters={hasFilters}
                    searchValue={searchValue}
                    onResetFilters={resetFilters}
                    onRetry={() => refetch()}
                />
                {!isError && meta && (
                    <ProductCatalogPagination
                        meta={meta}
                        page={page}
                        isFetching={isFetching}
                        onPageChange={setPage}
                    />
                )}
            </ContentContainer>
        </Section>
    );
}

export default function ProductCatalog() {
    return (
        <Suspense
            fallback={
                <Section className="py-8 sm:py-12 pb-16 md:pb-24">
                    <ContentContainer>
                        <ProductGridSkeleton />
                    </ContentContainer>
                </Section>
            }
        >
            <ProductsPage />
        </Suspense>
    );
}
