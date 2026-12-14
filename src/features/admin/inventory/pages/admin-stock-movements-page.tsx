"use client";

import SearchInput from "@/shared/components/search-input";
import TableSkeleton from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import StockMovementTypeTabs from "../components/movements/stock-movement-type-tabs";
import StockMovementsTable from "../components/movements/stock-movements-table";
import { useAdminStockMovements } from "../hooks/use-admin-stock-movements";

export default function AdminStockMovementsPage() {
    const {
        items,
        meta,
        summary,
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
                <StockMovementTypeTabs
                    value={type}
                    onChange={setType}
                    summary={summary}
                />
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
                <div className="flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
                    <p>
                        {hasFilters
                            ? search
                                ? `No movements match "${search}"`
                                : "No movements of this type"
                            : "No stock movements yet"}
                    </p>
                    {hasFilters && (
                        <Button variant="outline" onClick={reset}>
                            Clear filters
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}
