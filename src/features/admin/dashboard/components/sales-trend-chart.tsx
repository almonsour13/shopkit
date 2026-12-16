"use client";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/shared/components/ui/chart";
import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useRouter } from "next/navigation";
import type { SalesTrend } from "@/features/admin/dashboard/hooks/use-sales-trend";

type SalesTrendChartProps = {
    data: SalesTrend;
    isPlaceholderData: boolean;
};

const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
const longDayFormat = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const toDate = (date: string) => new Date(`${date}T00:00:00Z`);
const label = (date: string) => dayFormat.format(toDate(date));
const longLabel = (date: string) => longDayFormat.format(toDate(date));
const chartConfig = { revenue: { label: "Revenue", color: "var(--chart-4)" } } satisfies ChartConfig;

export default function SalesTrendChart({ data, isPlaceholderData }: SalesTrendChartProps) {
    const router = useRouter();

    return (
        <ChartContainer
            config={chartConfig}
            className={cn("aspect-auto h-64 w-full transition-opacity", isPlaceholderData && "opacity-60")}
        >
            <BarChart accessibilityLayer data={data.points} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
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
                    tickFormatter={(value: number) => compact.format(value)}
                />
                <ChartTooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                    content={
                        <ChartTooltipContent
                            hideIndicator
                            labelFormatter={(_, payload) => payload?.[0] ? longLabel(payload[0].payload.date) : ""}
                            formatter={(value, _name, item) => {
                                const orders = item.payload.orders as number;
                                return (
                                    <div className="flex w-full items-baseline justify-between gap-4">
                                        <span className="font-semibold tabular-nums">{formatMoney(Number(value))}</span>
                                        <span className="text-muted-foreground">{orders} {orders === 1 ? "order" : "orders"}</span>
                                    </div>
                                );
                            }}
                        />
                    }
                />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={28} className="cursor-pointer" onClick={(_, index) => {
                    const point = data.points[Number(index)];
                    if (point) router.push(`/admin/orders?date=${point.date}`);
                }} />
            </BarChart>
        </ChartContainer>
    );
}
