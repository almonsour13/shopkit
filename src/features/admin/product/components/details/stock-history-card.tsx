// stock-history-card.tsx
"use client";

import { ErrorState } from "@/shared/components/error-state";
import { EmptyState } from "@/shared/components/empty-state";
import { IconBadge } from "@/shared/components/icon-badge";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { DateText } from "@/shared/components/date-text";
import { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";
import { cn } from "@/shared/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useStockMovements } from "@/features/admin/product/hooks/use-stock-movements";

export default function StockHistoryCard() {
    const { data, isPending, isError, error, refetch } = useStockMovements();

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Stock History</CardTitle>
            </CardHeader>
            <CardContent>
                {/* Reset standalone ErrorState padding inside CardContent. */}
                {isPending ? (
                    <div
                        className="flex flex-col gap-3"
                        aria-busy="true"
                        aria-live="polite"
                    >
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-12 animate-pulse rounded-md bg-muted"
                            />
                        ))}
                        <span className="sr-only">
                            Loading stock history...
                        </span>
                    </div>
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                        retrySize="sm"
                        className="gap-2 p-0 text-sm"
                    />
                ) : data.length === 0 ? (
                    <EmptyState
                        title="No stock changes yet."
                        className="rounded-none border-0 px-0 py-6"
                    />
                ) : (
                    <ul className="divide-y">
                        {data.map((m) => {
                            const added = m.delta >= 0;
                            const Icon = added ? ArrowUpRight : ArrowDownRight;

                            return (
                                <li
                                    key={m.id}
                                    className="flex items-start gap-3 py-3"
                                >
                                    <IconBadge
                                        icon={Icon}
                                        size="sm"
                                        tone={added ? "soft" : "destructive"}
                                    />

                                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                                        <p className="font-medium">
                                            {STOCK_MOVEMENT_LABELS[m.type]}
                                        </p>
                                        {m.note && (
                                            <p className="break-words text-sm text-foreground/80">
                                                {m.note}
                                            </p>
                                        )}
                                        <p className="text-xs text-muted-foreground">
                                            {m.createdBy?.name ?? "Unknown"} ·{" "}
<DateText value={m.createdAt} />
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-col gap-1 text-right tabular-nums">
                                        <p
                                            className={cn(
                                                "text-base font-semibold",
                                                added
                                                    ? "text-primary"
                                                    : "text-destructive",
                                            )}
                                        >
                                            {added ? `+${m.delta}` : m.delta}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {m.stockAfter} in stock
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
