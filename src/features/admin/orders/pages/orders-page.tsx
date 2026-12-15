"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { SearchInput } from "@/shared/components/search-input";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { ErrorState } from "@/shared/components/error-state";
import { errorMessage } from "@/shared/lib/api";
import OrderStatusTabs from "@/features/admin/orders/components/list/order-status-tabs";
import OrdersEmptyState from "@/features/admin/orders/components/list/orders-empty-state";
import OrdersTable from "@/features/admin/orders/components/list/orders-table";
import { useAdminOrders } from "@/features/admin/orders/hooks/use-admin-orders";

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
                <Link
                    href="/admin/orders/new"
                    className={cn(buttonVariants({ size: "sm" }), "ml-auto shrink-0")}
                >
                    New order
                </Link>
            </AdminPageHeader>

            <AdminPageContent>
                <div className="flex flex-col gap-2">
                    <SearchInput search={search} onSearchChange={setSearch} />
                    <OrderStatusTabs value={status} onChange={setStatus} />
                </div>

                {isPending ? (
                    <TableSkeleton label="Loading orders..." />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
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
