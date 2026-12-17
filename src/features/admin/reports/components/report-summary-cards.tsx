"use client";

import { useReportSummary } from "@/features/admin/reports/hooks/use-report-summary";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Banknote, Boxes, ChartNoAxesCombined, ReceiptText } from "lucide-react";

export default function ReportSummaryCards({ from, to }: { from: string; to: string }) {
    const { data } = useReportSummary(from, to);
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
