"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useReportDailyRevenue } from "@/features/admin/reports/hooks/use-report-daily-revenue";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/ui/chart";
import { formatMoney } from "@/shared/lib/format";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

const config = { revenue: { label: "Revenue", color: "var(--chart-4)" } } satisfies ChartConfig;
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
const toDate = (value: string) => new Date(`${value}T00:00:00Z`);

export default function DailyRevenueCard({ from, to }: { from: string; to: string }) {
    const query = useReportDailyRevenue(from, to);
    const points = query.data ?? [];
    return (
        <DashboardCard title="Daily revenue" query={query} empty={points.length === 0 && "No revenue recorded in this period."}>
            {points.length > 0 && (
                <ChartContainer config={config} className="aspect-auto h-64 w-full">
                    <BarChart accessibilityLayer data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tickFormatter={(value: string) => dateLabel.format(toDate(value))} />
                        <YAxis width={44} tickLine={false} axisLine={false} tickFormatter={(value: number) => compact.format(value)} />
                        <ChartTooltip cursor={{ fill: "var(--muted)", opacity: 0.45 }} content={<ChartTooltipContent labelFormatter={(_, payload) => payload?.[0] ? dateLabel.format(toDate(payload[0].payload.date)) : ""} formatter={(value) => <span className="font-semibold tabular-nums">{formatMoney(Number(value))}</span>} />} />
                        <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    </BarChart>
                </ChartContainer>
            )}
        </DashboardCard>
    );
}
