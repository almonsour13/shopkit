"use client";

import { useReportSummary } from "@/features/admin/reports/hooks/use-report-summary";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ErrorState } from "@/shared/components/error-state";
import { errorMessage } from "@/shared/lib/api";
import { Banknote, Boxes, ChartNoAxesCombined, ReceiptText } from "lucide-react";

export default function ReportSummaryCards({ from, to }: { from: string; to: string }) {
    const query = useReportSummary(from, to);
    const data = query.data;

    if (query.isPending) {
        return (
            <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4" aria-busy="true">
                {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32" />)}
            </div>
        );
    }

    if (query.isError) {
        return <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} retrySize="sm" className="gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm" />;
    }

    if (!data) return null;

    return (
        <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
            <StatBlock label="Net revenue" value={<MoneyText value={data.revenue} />} detail="Approved/completed orders, returns excluded" icon={Banknote} />
            <StatBlock label="Gross profit" value={<MoneyText value={data.profit} />} detail="Based on order-time cost snapshots" icon={ChartNoAxesCombined} />
            <StatBlock label="Orders" value={data.orders} detail={`${data.unitsSold} units sold`} icon={ReceiptText} />
            <StatBlock label="Average order value" value={<MoneyText value={data.averageOrderValue} />} detail="Revenue divided by counted orders" icon={Boxes} />
        </div>
    );
}
