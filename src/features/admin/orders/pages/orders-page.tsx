"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import OrderStatusTabs from "@/features/admin/orders/components/list/order-status-tabs";
import OrdersEmptyState from "@/features/admin/orders/components/list/orders-empty-state";
import OrdersTable from "@/features/admin/orders/components/list/orders-table";
import { useAdminOrders } from "@/features/admin/orders/hooks/use-admin-orders";
import { useHasPermission } from "@/features/auth";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function OrdersPage() {
    const canUsePos = useHasPermission("pos.use");
    const {
        data,
        meta,
        search,
        setSearch,
        status,
        setStatus,
        date,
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
                {canUsePos && (
                    <Link
                        href="/admin/pos"
                        aria-label="New sale"
                        className={cn(
                            buttonVariants({ size: "xl" }),
                            "ml-auto shrink-0",
                        )}
                    >
                        <span className="hidden sm:block">New sale</span>
                        <Plus className="size-5" aria-hidden />
                    </Link>
                )}
            </AdminPageHeader>

            <AdminPageContent>
                <div className="flex flex-col gap-2">
                    <SearchInput search={search} onSearchChange={setSearch} />
                    <OrderStatusTabs value={status} onChange={setStatus} />
                    {date && (
                        <div className="flex items-center justify-between gap-3 rounded-md bg-muted px-3 py-2 text-sm">
                            <span>Orders created on {date}</span>
                            <Link href="/admin/orders" className={buttonVariants({ variant: "outline", size: "sm" })}>Clear date</Link>
                        </div>
                    )}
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
