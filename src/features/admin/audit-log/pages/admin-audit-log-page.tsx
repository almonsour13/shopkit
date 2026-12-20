"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import AuditLogDetailsDialog from "@/features/admin/audit-log/components/audit-log-details-dialog";
import AuditLogFilters from "@/features/admin/audit-log/components/audit-log-filters";
import AuditLogTable from "@/features/admin/audit-log/components/audit-log-table";
import { useAuditLog } from "@/features/admin/audit-log/hooks/use-audit-log";
import type { AuditLogEntry } from "@/features/admin/audit-log/types";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { useState } from "react";

export default function AdminAuditLogPage() {
    const {
        items,
        meta,
        isPending,
        isError,
        isFetching,
        error,
        refetch,
        search,
        setSearch,
        category,
        setCategory,
        action,
        setAction,
        range,
        setRange,
        page,
        setPage,
        reset,
        hasFilters,
    } = useAuditLog();

    const [selected, setSelected] = useState<AuditLogEntry | null>(null);

    return (
        <AdminPage>
            <AdminPageHeader title="Audit log">
                <h1>Audit log</h1>
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <TableSkeleton label="Loading audit log" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : (
                    <>
                        <AuditLogFilters
                            search={search}
                            onSearchChange={setSearch}
                            category={category}
                            onCategoryChange={setCategory}
                            action={action}
                            onActionChange={setAction}
                            range={range}
                            onRangeChange={setRange}
                            hasFilters={hasFilters}
                            onClear={reset}
                        />

                        {meta && (
                            <p className="text-sm text-muted-foreground">
                                <span className="font-medium text-foreground tabular-nums">
                                    {meta.total}
                                </span>{" "}
                                {meta.total === 1 ? "event" : "events"} ·
                                newest first
                            </p>
                        )}

                        {items.length > 0 ? (
                            <AuditLogTable
                                entries={items}
                                page={meta?.page ?? page}
                                totalPages={meta?.totalPages ?? 1}
                                total={meta?.total}
                                isFetching={isFetching}
                                onPageChange={setPage}
                                onView={setSelected}
                            />
                        ) : hasFilters ? (
                            <EmptyState
                                title="No matching activity"
                                description="Try another search, category, action, or date range."
                                action={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={reset}
                                    >
                                        Clear filters
                                    </Button>
                                }
                            />
                        ) : (
                            <EmptyState
                                title="No activity recorded yet"
                                description="Changes to users, roles, orders, stock, and catalog settings will appear here."
                            />
                        )}

                        <AuditLogDetailsDialog
                            entry={selected}
                            onOpenChange={(open) => {
                                if (!open) setSelected(null);
                            }}
                        />
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
