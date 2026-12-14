"use client";

import SearchInput from "@/shared/components/search-input";
import TableSkeleton from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import InventoryEmptyState from "../components/stock/inventory-empty-state";
import InventoryFilterTabs from "../components/stock/inventory-filter-tabs";
import InventoryTable from "../components/stock/inventory-table";
import { useAdminInventory } from "../hooks/use-admin-inventory";

export default function AdminInventoryPage() {
    const {
        items,
        meta,
        filter,
        setFilter,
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
    } = useAdminInventory();

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <SearchInput search={search} onSearchChange={setSearch} />
                <InventoryFilterTabs value={filter} onChange={setFilter} />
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
                <InventoryTable
                    items={items}
                    page={meta?.page ?? page}
                    totalPages={meta?.totalPages ?? 1}
                    total={meta?.total}
                    isFetching={isFetching}
                    onPageChange={setPage}
                />
            ) : (
                <InventoryEmptyState
                    search={search}
                    filter={filter}
                    hasFilters={hasFilters}
                    onClear={reset}
                />
            )}
        </div>
    );
}
