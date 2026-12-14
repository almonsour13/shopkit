"use client";

import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import SearchInput from "@/shared/components/search-input";
import TableSkeleton from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import CategoryTabs from "@/features/catalog/components/category-tabs";
import NewProductLink from "../components/list/new-product-link";
import ProductsEmptyState from "../components/list/products-empty-state";
import ProductsTable from "../components/list/products-table";
import StatusFilter from "../components/list/status-filter";
import { useAdminProducts } from "../hooks/use-admin-products";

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
    } = useAdminProducts();

    const hasFilters = Boolean(search) || Boolean(category) || status !== "ALL";

    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setStatus("ALL");
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Products" hideMenu={false}>
                <div className="flex flex-1 items-center justify-between">
                    <h1>Products</h1>
                    <NewProductLink className="md:hidden" />
                </div>
            </AdminPageHeader>
            <AdminPageContent>
                <div className="flex flex-col gap-2">
                    <div className="flex justify-between gap-2">
                        <div className="flex gap-2">
                            <SearchInput
                                search={search}
                                onSearchChange={setSearch}
                            />
                            <StatusFilter value={status} onChange={setStatus} />
                        </div>
                        <NewProductLink className="hidden md:flex" />
                    </div>
                    <CategoryTabs value={category} onChange={setCategory} />
                </div>

                {isPending ? (
                    <TableSkeleton />
                ) : isError ? (
                    <div className="flex flex-col items-start gap-3 p-6 text-destructive">
                        <p>{errorMessage(error)}</p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : data && data.length > 0 ? (
                    <ProductsTable
                        products={data}
                        page={meta?.page ?? page}
                        totalPages={meta?.totalPages ?? 1}
                        isFetching={isFetching}
                        onPageChange={setPage}
                    />
                ) : (
                    <ProductsEmptyState
                        search={search}
                        hasFilters={hasFilters}
                        onClear={clearFilters}
                    />
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
