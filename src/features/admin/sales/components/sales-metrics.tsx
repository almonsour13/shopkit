"use client";

import { useSalesTrend, type SalesRange } from "@/features/admin/dashboard";
import { ErrorState } from "@/shared/components/error-state";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { errorMessage } from "@/shared/lib/api";
import { Banknote, ReceiptText, ShoppingBag } from "lucide-react";
import { useState } from "react";

const GRID = "grid gap-2 sm:grid-cols-3 md:gap-4";
const RANGES: SalesRange[] = [7, 30, 90];

export default function SalesMetrics() {
    const [days, setDays] = useState<SalesRange>(30);
    const { data, isPending, isError, error, refetch } = useSalesTrend(days);

    const rangeControls = (
        <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium">Date range</span>
            <Tabs
                value={String(days)}
                onValueChange={(value) => setDays(Number(value) as SalesRange)}
                aria-label="Sales date range"
            >
                <TabsList className="h-8">
                    {RANGES.map((range) => (
                        <TabsTrigger
                            key={range}
                            value={String(range)}
                            className="px-3 text-xs"
                        >
                            {range}d
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>
        </div>
    );

    if (isPending) {
        return (
            <section aria-label="Sales metrics" className="flex flex-col gap-3">
                {rangeControls}
                <div className={GRID} aria-busy="true" aria-live="polite">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <Skeleton key={index} className="h-32" />
                    ))}
                    <span className="sr-only">Loading sales metrics...</span>
                </div>
            </section>
        );
    }

    if (isError) {
        return (
            <section aria-label="Sales metrics" className="flex flex-col gap-3">
                {rangeControls}
                <ErrorState
                    message={errorMessage(error)}
                    onRetry={() => refetch()}
                    retrySize="sm"
                    className="gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
                />
            </section>
        );
    }

    const averageSale = data.orders > 0 ? data.revenue / data.orders : 0;
    const rangeDetail = `Approved and completed · last ${days} days`;

    return (
        <section aria-label="Sales metrics" className="flex flex-col gap-2">
            {rangeControls}
            <div className={GRID}>
                <StatBlock
                    label="Revenue"
                    value={<MoneyText value={data.revenue} />}
                    detail={rangeDetail}
                    icon={Banknote}
                />
                <StatBlock
                    label="Sales"
                    value={data.orders}
                    detail={rangeDetail}
                    icon={ShoppingBag}
                />
                <StatBlock
                    label="Average sale"
                    value={<MoneyText value={averageSale} />}
                    detail={rangeDetail}
                    icon={ReceiptText}
                />
            </div>
        </section>
    );
}
