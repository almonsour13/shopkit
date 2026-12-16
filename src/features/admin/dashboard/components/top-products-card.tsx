"use client";

import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
import { ProductImage } from "@/shared/components/product-image";
import { ProgressBar } from "@/shared/components/progress-bar";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useMemo } from "react";
import { useTopProducts } from "@/features/admin/dashboard/hooks/use-top-products";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import type { SalesRange } from "@/features/admin/dashboard/hooks/use-sales-trend";

export default function TopProductsCard({ days }: { days: SalesRange }) {
    const query = useTopProducts(days);
    const data = query.data;

    const totals = useMemo(() => {
        if (!data) return null;
        return {
            revenue: data.items.reduce((s, p) => s + p.revenue, 0),
            units: data.items.reduce((s, p) => s + p.unitsSold, 0),
            maxUnits: Math.max(1, ...data.items.map((p) => p.unitsSold)),
        };
    }, [data]);

    return (
        <DashboardCard
            title={`Top products · ${data?.days ?? 30} days`}
            query={query}
            empty={
                data &&
                data.items.length === 0 &&
                "No sales yet in this period."
            }
        >
            {data && totals && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-end justify-between gap-3">
                        <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Top {data.items.length} revenue
                            </p>
                            <p className="text-3xl font-semibold tabular-nums tracking-tight">
                                <MoneyText value={totals.revenue} />
                            </p>
                        </div>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            {totals.units} units sold
                        </p>
                    </div>

                    <ol className="divide-y border-t">
                        {data.items.map((p, i) => {
                            const stock =
                                STOCK_STATE_STYLES[
                                    getStockState(p.stocks, p.lowStockAt)
                                ];
                            const share = (p.unitsSold / totals.maxUnits) * 100;

                            return (
                                <li
                                    key={p.id}
                                    className="flex items-center gap-3 py-3"
                                >
                                    <span
                                        className={cn(
                                            "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                                            i === 0
                                                ? "bg-primary text-primary-foreground"
                                                : "bg-muted text-muted-foreground",
                                        )}
                                    >
                                        {i + 1}
                                    </span>

                                    <ProductImage
                                        src={p.images?.[0]?.url}
                                        className="size-10 shrink-0 rounded-md"
                                    />

                                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                                        <div className="flex items-baseline justify-between gap-3">
                                            <Link
                                                href={`/admin/products/${p.slug}`}
                                                className="truncate font-medium hover:underline"
                                            >
                                                {p.name}
                                            </Link>
                                            <span className="shrink-0 text-sm font-semibold tabular-nums">
                                                <MoneyText value={p.revenue} />
                                            </span>
                                        </div>

                                        <ProgressBar
                                            value={share}
                                            label={`Sales share for ${p.name}`}
                                        />

                                        <div className="flex items-center justify-between gap-3 text-xs tabular-nums">
                                            <span className="text-muted-foreground">
                                                {p.unitsSold} sold
                                            </span>
                                            <span className={cn(stock.text)}>
                                                {p.stocks} in stock
                                            </span>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            )}
        </DashboardCard>
    );
}
