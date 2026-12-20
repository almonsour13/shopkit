"use client";

import AuditActor from "@/features/admin/audit-log/components/audit-actor";
import AuditCategoryBadge from "@/features/admin/audit-log/components/audit-category-badge";
import { getAuditActionMeta } from "@/features/admin/audit-log/constants";
import type { AuditLogEntry } from "@/features/admin/audit-log/types";
import { DateText } from "@/shared/components/date-text";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";

type AuditLogDetailsDialogProps = {
    entry: AuditLogEntry | null;
    onOpenChange: (open: boolean) => void;
};

const humanizeKey = (key: string) => {
    const words = key
        .replace(/[_-]+/g, " ")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .toLowerCase();
    return words.charAt(0).toUpperCase() + words.slice(1);
};

const formatMetadataValue = (value: unknown): string => {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (Array.isArray(value)) {
        if (value.length === 0) return "None";
        return value
            .map((item) =>
                item && typeof item === "object"
                    ? JSON.stringify(item)
                    : String(item),
            )
            .join(", ");
    }
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
};

export default function AuditLogDetailsDialog({
    entry,
    onOpenChange,
}: AuditLogDetailsDialogProps) {
    const metadataRows = entry?.metadata
        ? Object.entries(entry.metadata)
        : [];

    return (
        <Dialog open={Boolean(entry)} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                {entry && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex flex-wrap items-center gap-2 pr-8">
                                {getAuditActionMeta(entry.action).label}
                                <AuditCategoryBadge
                                    category={entry.category}
                                />
                            </DialogTitle>
                            <DialogDescription>
                                {entry.summary}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex flex-col gap-5">
                            <dl className="divide-y rounded-lg border px-3 text-sm">
                                <div className="flex items-center justify-between gap-4 py-2.5">
                                    <dt className="shrink-0 text-muted-foreground">
                                        Who
                                    </dt>
                                    <dd className="min-w-0">
                                        <AuditActor
                                            actor={entry.actor}
                                            className="justify-end text-right"
                                        />
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4 py-2.5">
                                    <dt className="text-muted-foreground">
                                        When
                                    </dt>
                                    <dd className="text-right font-medium">
                                        <DateText value={entry.createdAt} />
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4 py-2.5">
                                    <dt className="text-muted-foreground">
                                        Record
                                    </dt>
                                    <dd className="min-w-0 break-all text-right font-medium">
                                        {entry.entityType}
                                        {entry.entityId && (
                                            <span className="ml-1 font-mono text-xs text-muted-foreground">
                                                {entry.entityId}
                                            </span>
                                        )}
                                    </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4 py-2.5">
                                    <dt className="text-muted-foreground">
                                        Event ID
                                    </dt>
                                    <dd className="min-w-0 break-all text-right font-mono text-xs">
                                        {entry.id}
                                    </dd>
                                </div>
                            </dl>

                            {metadataRows.length > 0 && (
                                <div className="flex flex-col gap-2">
                                    <h3 className="text-sm font-medium">
                                        Details
                                    </h3>
                                    <dl className="divide-y rounded-lg border px-3 text-sm">
                                        {metadataRows.map(([key, value]) => (
                                            <div
                                                key={key}
                                                className="flex items-baseline justify-between gap-4 py-2.5"
                                            >
                                                <dt className="shrink-0 text-muted-foreground">
                                                    {humanizeKey(key)}
                                                </dt>
                                                <dd className="min-w-0 break-words text-right font-medium">
                                                    {formatMetadataValue(value)}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                size="xl"
                                onClick={() => onOpenChange(false)}
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
