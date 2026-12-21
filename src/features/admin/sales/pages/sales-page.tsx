"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import SalesEmptyState from "@/features/admin/sales/components/sales-empty-state";
import SalesMetrics from "@/features/admin/sales/components/sales-metrics";
import SalesTable from "@/features/admin/sales/components/sales-table";
import { useAdminSales } from "@/features/admin/sales/hooks/use-admin-sales";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { useExportAdminSales } from "@/features/admin/sales/hooks/use-export-admin-sales";
import { useHasPermission } from "@/features/auth";
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import { Download, LoaderCircle, Plus } from "lucide-react";
import Link from "next/link";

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
                        <Link
                            href="/admin/pos"
                            aria-label="New sale"
                            className={cn(
                                buttonVariants({ size: "xl" }),
                                "shrink-0",
                            )}
                        >
                            <span className="hidden sm:block">New sale</span>
                            <Plus className="size-5" aria-hidden />
                        </Link>
                    )}
                </div>
            </AdminPageHeader>
            <AdminPageContent>
                <SalesMetrics />
                <div className="flex flex-wrap items-center gap-2">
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
