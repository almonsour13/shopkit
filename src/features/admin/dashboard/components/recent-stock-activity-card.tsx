"use client";

import { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";
import { DateText } from "@/shared/components/date-text";
import { cn } from "@/shared/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRecentStockActivity } from "@/features/admin/dashboard/hooks/use-recent-stock-activity";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";

export default function RecentStockActivityCard() {
    const query = useRecentStockActivity();
    const movements = query.data ?? [];

    return (
        <DashboardCard
            title="Recent stock activity"
            query={query}
            empty={movements.length === 0 && "No stock changes yet."}
        >
            <ul className="divide-y">
                {movements.map((m) => {
                    const added = m.delta > 0;
                    const Icon = added ? ArrowUpRight : ArrowDownRight;

                    return (
                        <li
                            key={m.id}
                            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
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
                                <Link
                                    href={`/admin/products/${m.product.slug}`}
                                    className="block truncate font-medium hover:underline"
                                >
                                    {m.product.name}
                                </Link>
                                <p className="truncate text-xs text-muted-foreground">
                                    {STOCK_MOVEMENT_LABELS[m.type]} ·{" "}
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
        </DashboardCard>
    );
}
