"use client";

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from "@/shared/components/ui/chart";
import {
    compactNumberFormat,
    dayLabelFormat,
    formatMoney,
    longDayLabelFormat,
    parseDayKey,
} from "@/shared/lib/format";
import { useHasPermission } from "@/features/auth";
import { cn } from "@/shared/lib/utils";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useRouter } from "next/navigation";
import type { SalesTrend } from "@/features/admin/dashboard/hooks/use-sales-trend";

type SalesTrendChartProps = {
    data: SalesTrend;
    isPlaceholderData: boolean;
};

// Shared UTC day and compact-number formatters replace the local copies.
const label = (date: string) => dayLabelFormat.format(parseDayKey(date));
const longLabel = (date: string) => longDayLabelFormat.format(parseDayKey(date));
const chartConfig = { revenue: { label: "Revenue", color: "var(--chart-4)" } } satisfies ChartConfig;

export default function SalesTrendChart({ data, isPlaceholderData }: SalesTrendChartProps) {
    const router = useRouter();
    const canViewOrders = useHasPermission("orders.view");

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
                    tickFormatter={(value: number) => compactNumberFormat.format(value)}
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
                <Bar
                    dataKey="revenue"
                    fill="var(--color-revenue)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                    className={canViewOrders ? "cursor-pointer" : undefined}
                    onClick={
                        canViewOrders
                            ? (_, index) => {
                                  const point = data.points[Number(index)];
                                  if (point)
                                      router.push(`/admin/orders?date=${point.date}`);
                              }
                            : undefined
                    }
                />
            </BarChart>
        </ChartContainer>
    );
}
