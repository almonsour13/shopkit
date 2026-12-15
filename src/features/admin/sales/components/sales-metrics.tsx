"use client";

import { useSalesTrend } from "@/features/admin/dashboard";
import { ErrorState } from "@/shared/components/error-state";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { errorMessage } from "@/shared/lib/api";
import { Banknote, ReceiptText, ShoppingBag } from "lucide-react";

const GRID = "grid gap-3 sm:grid-cols-3";

export default function SalesMetrics() {
    const { data, isPending, isError, error, refetch } = useSalesTrend(30);

    if (isPending) {
        return (
            <div className={GRID} aria-busy="true" aria-live="polite">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Skeleton key={index} className="h-32" />
                ))}
                <span className="sr-only">Loading sales metrics...</span>
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                message={errorMessage(error)}
                onRetry={() => refetch()}
                retrySize="sm"
                className="gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
            />
        );
    }

    const averageSale = data.orders > 0 ? data.revenue / data.orders : 0;
    const rangeDetail = "Approved and completed · last 30 days";

    return (
        <section aria-label="Sales metrics" className={GRID}>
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
        </section>
    );
}
