// stock-history-card.tsx
"use client";

import { ErrorState } from "@/shared/components/error-state";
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
                {isPending ? (
                    <div
                        className="space-y-3"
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
                    <p className="text-sm text-muted-foreground">
                        No stock changes yet.
                    </p>
                ) : (
                    <ul className="divide-y">
                        {data.map((m) => {
                            const added = m.delta >= 0;
                            const Icon = added ? ArrowUpRight : ArrowDownRight;

                            return (
                                <li
                                    key={m.id}
                                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                                >
                                    <span
                                        className={cn(
                                            "flex size-8 shrink-0 items-center justify-center rounded-full",
                                            added
                                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                                                : "bg-destructive/10 text-destructive",
                                        )}
                                        aria-hidden
                                    >
                                        <Icon className="size-4" />
                                    </span>

                                    <div className="min-w-0 flex-1 space-y-0.5">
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

                                    <div className="shrink-0 space-y-0.5 text-right tabular-nums">
                                        <p
                                            className={cn(
                                                "text-base font-semibold",
                                                added
                                                    ? "text-emerald-600 dark:text-emerald-500"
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
