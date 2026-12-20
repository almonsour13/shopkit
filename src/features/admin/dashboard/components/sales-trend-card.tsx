"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import SalesTrendChart from "@/features/admin/dashboard/components/sales-trend-chart";
import {
    useSalesTrend,
    type SalesRange,
} from "@/features/admin/dashboard/hooks/use-sales-trend";
import { useHasPermission } from "@/features/auth";
import { MoneyText } from "@/shared/components/money-text";
import { dayLabelFormat, parseDayKey } from "@/shared/lib/format";
import { useMemo } from "react";

// Uses the shared UTC day formatter instead of a local copy.
const label = (date: string) => dayLabelFormat.format(parseDayKey(date));

export default function SalesTrendCard({ days }: { days: SalesRange }) {
    const canViewReports = useHasPermission("reports.view");
    const query = useSalesTrend(days);
    const data = query.data;

    const stats = useMemo(() => {
        if (!data || data.points.length === 0) return null;
        const best = data.points.reduce(
            (a, p) => (p.revenue > a.revenue ? p : a),
            data.points[0],
        );
        return { perDay: data.revenue / data.days, best };
    }, [data]);

    return (
        <DashboardCard
            title="Sales trend"
            query={query}
            empty={data && data.orders === 0 && "No sales in this period."}
            action={
                canViewReports
                    ? { href: "/admin/reports", label: "Full report" }
                    : undefined
            }
            controls={
                <span className="text-sm text-muted-foreground">
                    Last {days} days
                </span>
            }
        >
            {data && stats && (
                <div className="flex flex-col gap-4">
                    <p className="text-sm text-muted-foreground tabular-nums">
                        <MoneyText value={stats.perDay} /> per day · best day{" "}
                        <MoneyText value={stats.best.revenue} /> on{" "}
                        {label(stats.best.date)}
                    </p>

                    <SalesTrendChart
                        data={data}
                        isPlaceholderData={query.isPlaceholderData}
                    />
                </div>
            )}
        </DashboardCard>
    );
}
