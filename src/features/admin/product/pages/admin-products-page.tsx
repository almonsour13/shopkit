"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { ErrorState } from "@/shared/components/error-state";
import { errorMessage } from "@/shared/lib/api";
import { COMMON_COPY } from "@/shared/lib/copy";
import ProductCategoryTabs from "@/features/admin/product/components/list/product-category-tabs";
import NewProductLink from "@/features/admin/product/components/list/new-product-link";
import ProductsEmptyState from "@/features/admin/product/components/list/products-empty-state";
import ProductsTable from "@/features/admin/product/components/list/products-table";
import StatusFilter from "@/features/admin/product/components/list/status-filter";
import { useAdminProducts } from "@/features/admin/product/hooks/use-admin-products";

export default function AdminProductsPage() {
    const {
        data,
        meta,
        isFetching,
        isPending,
        isError,
        error,
        refetch,
        search,
        setSearch,
        page,
        setPage,
        category,
        setCategory,
        status,
        setStatus,
        reset,
        hasFilters,
    } = useAdminProducts();

    return (
        <AdminPage>
            <AdminPageHeader title="Products">
                <h1>Products</h1>
                {/* in the header at every width, like every other list page */}
                <NewProductLink />
            </AdminPageHeader>
            <AdminPageContent>
                <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                        <SearchInput
                            search={search}
                            onSearchChange={setSearch}
                        />
                        <StatusFilter value={status} onChange={setStatus} />
                    </div>
                    <ProductCategoryTabs value={category} onChange={setCategory} />
                </div>

                {isPending ? (
                    <TableSkeleton label={COMMON_COPY.loadingProducts} />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                        variant="panel"
                    />
                ) : data && data.length > 0 ? (
                    <ProductsTable
                        products={data}
                        page={meta?.page ?? page}
                        totalPages={meta?.totalPages ?? 1}
                        total={meta?.total}
                        isFetching={isFetching}
                        onPageChange={setPage}
                    />
                ) : (
                    <ProductsEmptyState
                        search={search}
                        hasFilters={hasFilters}
                        onClear={reset}
                    />
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
