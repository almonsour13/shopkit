"use client";

import StockMovementTypeTabs from "@/features/admin/inventory/components/movements/stock-movement-type-tabs";
import StockMovementsTable from "@/features/admin/inventory/components/movements/stock-movements-table";
import { useAdminStockMovements } from "@/features/admin/inventory/hooks/use-admin-stock-movements";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { COMMON_COPY } from "@/shared/lib/copy";
import Link from "next/link";

export default function AdminStockMovementsPage() {
    const {
        items,
        meta,
        type,
        setType,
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
    } = useAdminStockMovements();

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <SearchInput search={search} onSearchChange={setSearch} />
                <StockMovementTypeTabs value={type} onChange={setType} />
            </div>

            {isPending ? (
                <TableSkeleton label="Loading stock movements..." />
            ) : isError ? (
                <ErrorState
                    message={errorMessage(error)}
                    onRetry={() => refetch()}
                    variant="panel"
                />
            ) : items.length > 0 ? (
                <StockMovementsTable
                    items={items}
                    page={meta?.page ?? page}
                    totalPages={meta?.totalPages ?? 1}
                    total={meta?.total}
                    isFetching={isFetching}
                    onPageChange={setPage}
                />
            ) : (
                <EmptyState
                    title={
                        hasFilters
                            ? search
                                ? `No movements match "${search}"`
                                : "No movements of this type"
                            : "No stock movements yet"
                    }
                    action={
                        hasFilters ? (
                            <Button variant="outline" onClick={reset}>
                                {COMMON_COPY.clearFilters}
                            </Button>
                        ) : (
                            <Link
                                href="/admin/inventory"
                                className={buttonVariants({
                                    variant: "outline",
                                })}
                            >
                                Open inventory
                            </Link>
                        )
                    }
                />
            )}
        </div>
    );
}
