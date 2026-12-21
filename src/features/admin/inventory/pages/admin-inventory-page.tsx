"use client";

import InventoryEmptyState from "@/features/admin/inventory/components/stock/inventory-empty-state";
import InventoryIntelligenceCard from "@/features/admin/inventory/components/inventory-intelligence-card";
import InventoryFilterTabs from "@/features/admin/inventory/components/stock/inventory-filter-tabs";
import InventoryTable from "@/features/admin/inventory/components/stock/inventory-table";
import { useAdminInventory } from "@/features/admin/inventory/hooks/use-admin-inventory";
import { useExportAdminInventory } from "@/features/admin/inventory/hooks/use-export-admin-inventory";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { Download, LoaderCircle } from "lucide-react";

export default function AdminInventoryPage() {
    const { mutate: exportInventory, isPending: isExporting } =
        useExportAdminInventory();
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
            <InventoryIntelligenceCard />
            <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <SearchInput search={search} onSearchChange={setSearch} />
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        title="Download the inventory list for the current filters as a CSV file"
                        disabled={isExporting}
                        onClick={() => exportInventory({ filter, search })}
                        className="shrink-0"
                    >
                        {isExporting ? (
                            <LoaderCircle
                                data-icon="inline-start"
                                aria-hidden
                                className="animate-spin"
                            />
                        ) : (
                            <Download data-icon="inline-start" aria-hidden />
                        )}
                        {isExporting ? "Preparing CSV..." : "Export CSV"}
                    </Button>
                </div>
                <InventoryFilterTabs value={filter} onChange={setFilter} />
            </div>

            {isPending ? (
                <TableSkeleton label="Loading inventory..." />
            ) : isError ? (
                <ErrorState
                    message={errorMessage(error)}
                    onRetry={() => refetch()}
                    variant="panel"
                />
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
