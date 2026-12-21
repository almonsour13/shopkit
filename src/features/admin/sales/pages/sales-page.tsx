"use client";

import {
    AdminHeaderAction,
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import SalesEmptyState from "@/features/admin/sales/components/sales-empty-state";
import SalesMetrics from "@/features/admin/sales/components/sales-metrics";
import SalesTable from "@/features/admin/sales/components/sales-table";
import { useAdminSales } from "@/features/admin/sales/hooks/use-admin-sales";
import { useExportAdminSales } from "@/features/admin/sales/hooks/use-export-admin-sales";
import { useHasPermission } from "@/features/auth";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { Download, LoaderCircle } from "lucide-react";

export default function SalesPage() {
    const canUsePos = useHasPermission("pos.use");
    const { mutate: exportSales, isPending: isExporting } =
        useExportAdminSales();
    const {
        data,
        meta,
        search,
        setSearch,
        source,
        includeVoided,
        setIncludeVoided,
        from,
        to,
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

                <div className="ml-auto flex shrink-0 items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        title="Download the sales list for the current filters as a CSV file"
                        disabled={isExporting}
                        onClick={() =>
                            exportSales({
                                search,
                                source,
                                includeVoided,
                                from,
                                to,
                            })
                        }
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
                    {canUsePos && (
                        <AdminHeaderAction
                            label="New sale"
                            href="/admin/pos"
                            className="ml-0"
                        />
                    )}
                </div>
            </AdminPageHeader>
            <AdminPageContent>
                <SalesMetrics />
                <div className="flex items-center gap-2">
                    <SearchInput
                        search={search}
                        onSearchChange={setSearch}
                        label="Search sales"
                        placeholder="Search sales..."
                    />
                    <Button
                        type="button"
                        variant={includeVoided ? "default" : "outline"}
                        size="xl"
                        aria-pressed={includeVoided}
                        onClick={() => setIncludeVoided(!includeVoided)}
                    >
                        Show voided
                    </Button>
                </div>
                {isPending ? (
                    <TableSkeleton label="Loading sales..." />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                        variant="panel"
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
