"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import SalesTrendChart from "@/features/admin/dashboard/components/sales-trend-chart";
import {
    useSalesTrend,
    type SalesRange,
} from "@/features/admin/dashboard/hooks/use-sales-trend";
import { MoneyText } from "@/shared/components/money-text";
import { useMemo } from "react";

// dates are UTC day keys, so format them in UTC to avoid shifting a day
const dayFormat = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});
const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
const label = (date: string) => dayFormat.format(toDate(date));

export default function SalesTrendCard({ days }: { days: SalesRange }) {
    const query = useSalesTrend(days);
    const data = query.data;

    const stats = useMemo(() => {
        if (!data) return null;
        const average = data.orders > 0 ? data.revenue / data.orders : 0;
        const perDay = data.revenue / data.days;
        const best = data.points.reduce(
            (a, p) => (p.revenue > a.revenue ? p : a),
            data.points[0],
        );
        return { average, perDay, best };
    }, [data]);

    return (
        <DashboardCard
            title="Sales trend"
            query={query}
            empty={data && data.orders === 0 && "No sales in this period."}
            controls={
                <span className="text-sm text-muted-foreground">
                    Last {days} days
                </span>
            }
        >
            {data && stats && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Revenue · last {data.days} days
                        </p>
                        <p className="text-3xl font-semibold tabular-nums tracking-tight">
                            <MoneyText value={data.revenue} />
                        </p>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            <>
                                <MoneyText value={stats.perDay} /> / day
                            </>
                        </p>
                    </div>

                    <dl className="grid grid-cols-2 gap-4 border-y py-3 md:grid-cols-3">
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                Orders
                            </dt>
                            <dd className="text-lg font-semibold tabular-nums">
                                {data.orders}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs text-muted-foreground">
                                Average order
                            </dt>
                            <dd className="text-lg font-semibold tabular-nums">
                                <MoneyText value={stats.average} />
                            </dd>
                        </div>
                        <div className="col-span-2 md:col-span-1">
                            <dt className="text-xs text-muted-foreground">
                                Best day
                            </dt>
                            <dd className="text-lg font-semibold tabular-nums">
                                <MoneyText value={stats.best.revenue} />
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                    {label(stats.best.date)}
                                </span>
                            </dd>
                        </div>
                    </dl>

                    <SalesTrendChart
                        data={data}
                        isPlaceholderData={query.isPlaceholderData}
                    />
                </div>
            )}
        </DashboardCard>
    );
}
