"use client";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/shared/components/ui/chart";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { MoneyText } from "@/shared/components/money-text";
import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useSalesTrend, type SalesRange } from "@/features/admin/dashboard/hooks/use-sales-trend";
import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";

const RANGES: SalesRange[] = [7, 30, 90];

// dates are UTC day keys, so format them in UTC to avoid shifting a day
const dayFormat = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});
const longDayFormat = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});
const compact = new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
});

const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
const label = (date: string) => dayFormat.format(toDate(date));
const longLabel = (date: string) => longDayFormat.format(toDate(date));

// on Tailwind v3 / older shadcn, use "hsl(var(--chart-1))"
const chartConfig = {
    revenue: { label: "Revenue", color: "var(--chart-4)" },
} satisfies ChartConfig;

export default function SalesTrendCard() {
    const [days, setDays] = useState<SalesRange>(30);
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
                <Tabs
                    value={String(days)}
                    onValueChange={(v) => setDays(Number(v) as SalesRange)}
                >
                    <TabsList className="h-8">
                        {RANGES.map((r) => (
                            <TabsTrigger
                                key={r}
                                value={String(r)}
                                className="px-3 text-xs"
                            >
                                {r}d
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
            }
        >
            {data && stats && (
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Revenue · last {data.days} days
                        </p>
                        <p className="text-3xl font-semibold tabular-nums tracking-tight">
                            <MoneyText value={data.revenue} />
                        </p>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            <><MoneyText value={stats.perDay} /> / day</>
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

                    <ChartContainer
                        config={chartConfig}
                        className={cn(
                            "aspect-auto h-64 w-full transition-opacity",
                            query.isPlaceholderData && "opacity-60",
                        )}
                    >
                        <BarChart
                            accessibilityLayer
                            data={data.points}
                            margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
                        >
                            <CartesianGrid
                                vertical={false}
                                strokeDasharray="3 3"
                            />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={data.days <= 7 ? 8 : 32}
                                interval="preserveStartEnd"
                                tickFormatter={label}
                            />
                            <YAxis
                                width={40}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(v: number) => compact.format(v)}
                            />
                            <ChartTooltip
                                cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                                content={
                                    <ChartTooltipContent
                                        hideIndicator
                                        labelFormatter={(_, payload) =>
                                            payload?.[0]
                                                ? longLabel(
                                                      payload[0].payload.date,
                                                  )
                                                : ""
                                        }
                                        formatter={(value, _name, item) => {
                                            const orders = item.payload
                                                .orders as number;
                                            return (
                                                <div className="flex w-full items-baseline justify-between gap-4">
                                                    <span className="font-semibold tabular-nums">
                                                        {formatMoney(
                                                            Number(value),
                                                        )}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {orders}{" "}
                                                        {orders === 1
                                                            ? "order"
                                                            : "orders"}
                                                    </span>
                                                </div>
                                            );
                                        }}
                                    />
                                }
                            />
                            <Bar
                                dataKey="revenue"
                                fill="var(--color-revenue)"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                        </BarChart>
                    </ChartContainer>
                </div>
            )}
        </DashboardCard>
    );
}
