"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import SalesEmptyState from "@/features/admin/sales/components/sales-empty-state";
import SalesMetrics from "@/features/admin/sales/components/sales-metrics";
import SalesTable from "@/features/admin/sales/components/sales-table";
import { useAdminSales } from "@/features/admin/sales/hooks/use-admin-sales";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function SalesPage() {
    const {
        data,
        meta,
        search,
        setSearch,
        page,
        setPage,
        reset,
        hasFilters,
        isPending,
        isFetching,
        isError,
        error,
        refetch,
    } = useAdminSales();

    return (
        <AdminPage>
            <AdminPageHeader title="Sales">
                <h1>Sales</h1>

                <Link
                    href="/admin/orders/new"
                    className={cn(
                        buttonVariants({ size: "xl" }),
                        "ml-auto shrink-0",
                    )}
                >
                    <span className="hidden sm:block">New Order</span>
                    <Plus className="size-5" />
                </Link>
            </AdminPageHeader>
            <AdminPageContent>
                <SalesMetrics />
                <SearchInput
                    search={search}
                    onSearchChange={setSearch}
                    label="Search sales"
                    placeholder="Search sales..."
                />
                {isPending ? (
                    <TableSkeleton label="Loading sales..." />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : data && data.length > 0 ? (
                    <SalesTable
                        sales={data}
                        page={meta?.page ?? page}
                        totalPages={meta?.totalPages ?? 1}
                        total={meta?.total}
                        isFetching={isFetching}
                        onPageChange={setPage}
                    />
                ) : (
                    <SalesEmptyState hasFilters={hasFilters} onClear={reset} />
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
