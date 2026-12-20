import AuditActor from "@/features/admin/audit-log/components/audit-actor";
import AuditCategoryBadge from "@/features/admin/audit-log/components/audit-category-badge";
import { getAuditActionMeta } from "@/features/admin/audit-log/constants";
import type { AuditLogEntry } from "@/features/admin/audit-log/types";
import { DateText } from "@/shared/components/date-text";
import { TablePagination } from "@/shared/components/table-pagination";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import { ChevronRight } from "lucide-react";

type AuditLogTableProps = {
    entries: AuditLogEntry[];
    page: number;
    totalPages: number;
    total?: number;
    isFetching: boolean;
    onPageChange: (page: number) => void;
    onView: (entry: AuditLogEntry) => void;
};

export default function AuditLogTable({
    entries,
    page,
    totalPages,
    total,
    isFetching,
    onPageChange,
    onView,
}: AuditLogTableProps) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 transition-opacity",
                isFetching && "opacity-60",
            )}
        >
            <section aria-label="Audit log entries">
                <Card className="overflow-hidden p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead>Activity</TableHead>
                                <TableHead className="hidden w-48 md:table-cell">
                                    Who
                                </TableHead>
                                <TableHead className="w-44">When</TableHead>
                                <TableHead className="w-12 text-right">
                                    <span className="sr-only">Details</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {entries.map((entry) => (
                                <TableRow key={entry.id}>
                                    <TableCell className="whitespace-normal">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => onView(entry)}
                                                className="text-left font-medium hover:underline focus-visible:underline focus-visible:outline-none"
                                            >
                                                {getAuditActionMeta(entry.action).label}
                                            </button>
                                            <AuditCategoryBadge
                                                category={entry.category}
                                            />
                                        </div>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {entry.summary}
                                        </p>
                                        <AuditActor
                                            actor={entry.actor}
                                            className="mt-2 md:hidden"
                                        />
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">
                                        <AuditActor
                                            actor={entry.actor}
                                            className="max-w-48"
                                        />
                                    </TableCell>
                                    <TableCell className="align-top text-sm text-muted-foreground">
                                        <DateText value={entry.createdAt} />
                                    </TableCell>
                                    <TableCell className="align-top text-right">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`View details: ${entry.summary}`}
                                            onClick={() => onView(entry)}
                                        >
                                            <ChevronRight
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </section>

            <TablePagination
                page={page}
                totalPages={totalPages}
                total={total}
                isFetching={isFetching}
                onPageChange={onPageChange}
            />
        </div>
    );
}
