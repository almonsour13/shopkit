"use client";

import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import { marginPercent } from "@/features/admin/reports/report-range";
import { ErrorState } from "@/shared/components/error-state";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { errorMessage } from "@/shared/lib/api";
import { Banknote, Receipt, ShoppingBasket, TrendingUp } from "lucide-react";

const GRID = "grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4";

export default function ReportSummaryCards({
    from,
    to,
}: {
    from: string;
    to: string;
}) {
    const query = useAdminReports(from, to);
    const summary = query.data?.summary;

    if (query.isPending) {
        return (
            <div className={GRID} aria-busy="true" aria-live="polite">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-28" />
                ))}
                <span className="sr-only">Loading report summary...</span>
            </div>
        );
    }

    if (query.isError || !summary) {
        return (
            <ErrorState
                message={errorMessage(query.error)}
                onRetry={() => query.refetch()}
                retrySize="sm"
                className="gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
            />
        );
    }

    return (
        <div className={GRID}>
            <StatBlock
                label="Net revenue"
                value={<MoneyText value={summary.revenue} />}
                detail="Sales minus returns"
                icon={Banknote}
            />
            <StatBlock
                label="Gross profit"
                value={<MoneyText value={summary.profit} />}
                detail={`Revenue minus item cost · ${marginPercent(summary.profit, summary.revenue)}% margin`}
                icon={TrendingUp}
            />
            <StatBlock
                label="Orders sold"
                value={summary.orders}
                detail={`Approved or completed · ${summary.unitsSold} units`}
                icon={Receipt}
            />
            <StatBlock
                label="Average order"
                value={<MoneyText value={summary.averageOrderValue} />}
                detail="Net revenue ÷ orders sold"
                icon={ShoppingBasket}
            />
        </div>
    );
}
