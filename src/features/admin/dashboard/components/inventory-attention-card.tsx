"use client";

import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
import { AddStockDialog } from "@/features/admin/product";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Boxes, PackagePlus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
    useInventoryAttention,
    type AttentionItem,
} from "@/features/admin/dashboard/hooks/use-inventory-attention";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";

function StockBar({
    stocks,
    lowStockAt,
}: Pick<AttentionItem, "stocks" | "lowStockAt">) {
    const style = STOCK_STATE_STYLES[getStockState(stocks, lowStockAt)];
    const percent = Math.min(
        100,
        Math.round((stocks / Math.max(lowStockAt * 3, 1)) * 100),
    );

    return (
        <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Stock level"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
        >
            <div
                className={cn(
                    "h-full rounded-full transition-[width]",
                    style.bgColor,
                )}
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}

export default function InventoryAttentionCard() {
    const query = useInventoryAttention();
    const [selected, setSelected] = useState<AttentionItem | null>(null);
    const items = useMemo(() => query.data ?? [], [query.data]);

    const counts = useMemo(() => {
        const out = items.filter((p) => p.stocks <= 0).length;
        return { out, low: items.length - out };
    }, [items]);

    return (
        <>
            <DashboardCard
                title="Inventory attention"
                action={{ href: "/admin/inventory", label: "View all" }}
                query={query}
                empty={
                    items.length === 0 && (
                        <span className="flex items-center gap-3">
                            <Boxes
                                className="size-5 text-emerald-600"
                                aria-hidden
                            />
                            All products are above their low-stock threshold.
                        </span>
                    )
                }
            >
                <div className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div className="space-y-1">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Need restocking
                            </p>
                            <p className="text-3xl font-semibold tabular-nums tracking-tight">
                                {items.length}
                                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                                    {items.length === 1
                                        ? "product"
                                        : "products"}
                                </span>
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {counts.out > 0 && (
                                <Badge variant="destructive">
                                    {counts.out} out
                                </Badge>
                            )}
                            {counts.low > 0 && (
                                <Badge variant="secondary">
                                    {counts.low} low
                                </Badge>
                            )}
                        </div>
                    </div>

                    <ul className="divide-y border-t">
                        {items.map((p) => {
                            const out = p.stocks <= 0;
                            return (
                                <li
                                    key={p.id}
                                    className="flex items-center gap-4 py-3 last:pb-0"
                                >
                                    <div className="min-w-0 flex-1 space-y-1.5">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <Link
                                                href={`/admin/products/${p.slug}`}
                                                className="truncate font-medium hover:underline"
                                            >
                                                {p.name}
                                            </Link>
                                            <span
                                                className={cn(
                                                    "shrink-0 text-sm tabular-nums",
                                                    out
                                                        ? "font-semibold text-destructive"
                                                        : "text-muted-foreground",
                                                )}
                                            >
                                                {out
                                                    ? "Out of stock"
                                                    : `${p.stocks} / ${p.lowStockAt}`}
                                            </span>
                                        </div>
                                        <StockBar
                                            stocks={p.stocks}
                                            lowStockAt={p.lowStockAt}
                                        />
                                    </div>
                                    <Button
                                        variant={out ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setSelected(p)}
                                        aria-label={`Add stock for ${p.name}`}
                                    >
                                        <PackagePlus
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Add
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </DashboardCard>

            {selected && (
                <AddStockDialog
                    product={selected}
                    open
                    onOpenChange={(open) => !open && setSelected(null)}
                />
            )}
        </>
    );
}
