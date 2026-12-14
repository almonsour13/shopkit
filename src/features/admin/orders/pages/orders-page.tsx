"use client";

import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import SearchInput from "@/shared/components/search-input";
import TableSkeleton from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import OrderStatusTabs from "../components/list/order-status-tabs";
import OrdersEmptyState from "../components/list/orders-empty-state";
import OrdersTable from "../components/list/orders-table";
import { useAdminOrders } from "../hooks/use-admin-orders";

export default function OrdersPage() {
    const {
        data,
        meta,
        search,
        setSearch,
        status,
        setStatus,
        page,
        setPage,
        reset,
        hasFilters,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useAdminOrders();

    return (
        <AdminPage>
            <AdminPageHeader title="Orders">
                <h1>Orders</h1>
            </AdminPageHeader>

            <AdminPageContent>
                <div className="flex flex-col gap-2">
                    <SearchInput search={search} onSearchChange={setSearch} />
                    <OrderStatusTabs value={status} onChange={setStatus} />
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
                    <OrdersTable
                        orders={data}
                        page={meta?.page ?? page}
                        totalPages={meta?.totalPages ?? 1}
                        total={meta?.total}
                        isFetching={isFetching}
                        onPageChange={setPage}
                    />
                ) : (
                    <OrdersEmptyState
                        search={search}
                        hasFilters={hasFilters}
                        onClear={reset}
                    />
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
