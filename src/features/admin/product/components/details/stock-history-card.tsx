// stock-history-card.tsx
"use client";

import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { dateFormat } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useStockMovements } from "../../hooks/use-stock-movements";

export const TYPE_LABELS = {
    RESTOCK: "Restock",
    ADJUSTMENT: "Adjustment",
    SALE: "Sale",
    RETURN: "Return",
} as const;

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
                    <div className="flex flex-col items-start gap-2">
                        <p className="text-sm text-destructive">
                            {errorMessage(error)}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => refetch()}
                        >
                            Try again
                        </Button>
                    </div>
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
                                            {TYPE_LABELS[m.type]}
                                        </p>
                                        {m.note && (
                                            <p className="break-words text-sm text-foreground/80">
                                                {m.note}
                                            </p>
                                        )}
                                        <p className="text-xs text-muted-foreground">
                                            {m.createdBy?.name ?? "Unknown"} ·{" "}
                                            {dateFormat.format(
                                                new Date(m.createdAt),
                                            )}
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
