"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/shared/components/ui/chart";
import { formatMoney } from "@/shared/lib/format";
import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Line,
    XAxis,
    YAxis,
} from "recharts";

const config = {
    revenue: { label: "Revenue", color: "var(--chart-4)" },
    profit: { label: "Gross profit", color: "var(--chart-1)" },
} satisfies ChartConfig;

const compact = new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
});
const dateLabel = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});
const toDate = (value: string) => new Date(`${value}T00:00:00Z`);

export default function RevenueProfitCard({
    from,
    to,
}: {
    from: string;
    to: string;
}) {
    const query = useAdminReports(from, to);
    const points = query.data?.daily ?? [];
    const hasSales = points.some((point) => point.revenue > 0);

    return (
        <DashboardCard
            title="Revenue and profit"
            query={query}
            empty={query.data && !hasSales && "No sales in this period."}
        >
            <ChartContainer config={config} className="aspect-auto h-64 w-full">
                <ComposedChart
                    accessibilityLayer
                    data={points}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                        minTickGap={24}
                        tickFormatter={(value: string) =>
                            dateLabel.format(toDate(value))
                        }
                    />
                    <YAxis
                        width={44}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value: number) => compact.format(value)}
                    />
                    <ChartTooltip
                        cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                        content={
                            <ChartTooltipContent
                                labelFormatter={(_, payload) =>
                                    payload?.[0]
                                        ? dateLabel.format(
                                              toDate(payload[0].payload.date),
                                          )
                                        : ""
                                }
                                formatter={(value, name) => (
                                    <div className="flex w-full items-center justify-between gap-4">
                                        <span className="text-muted-foreground">
                                            {config[name as keyof typeof config]
                                                ?.label ?? name}
                                        </span>
                                        <span className="font-semibold tabular-nums">
                                            {formatMoney(Number(value))}
                                        </span>
                                    </div>
                                )}
                            />
                        }
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar
                        dataKey="revenue"
                        fill="var(--color-revenue)"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={32}
                    />
                    <Line
                        dataKey="profit"
                        type="monotone"
                        stroke="var(--color-profit)"
                        strokeWidth={2}
                        dot={false}
                    />
                </ComposedChart>
            </ChartContainer>
        </DashboardCard>
    );
}
