"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useReportSalesSources } from "@/features/admin/reports/hooks/use-report-sales-sources";
import { MoneyText } from "@/shared/components/money-text";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/ui/chart";
import { Cell, Pie, PieChart } from "recharts";

const config = {
    ONLINE: { label: "Online", color: "var(--chart-2)" },
    WALK_IN: { label: "Walk-in", color: "var(--chart-4)" },
} satisfies ChartConfig;

export default function SalesBySourceCard({ from, to }: { from: string; to: string }) {
    const query = useReportSalesSources(from, to);
    const sources = query.data ?? [];
    return (
        <DashboardCard title="Sales by source" query={query} empty={sources.length === 0 && "No sales in this period."}>
            {sources.length > 0 && (
                <div className="flex flex-col gap-4">
                    <ChartContainer config={config} className="mx-auto aspect-square max-h-56 w-full">
                        <PieChart>
                            <ChartTooltip content={<ChartTooltipContent formatter={(value, name) => <span className="font-semibold tabular-nums">{name}: {Number(value).toLocaleString()} orders</span>} />} />
                            <Pie data={sources} dataKey="orders" nameKey="source" innerRadius={55} outerRadius={82} paddingAngle={3} strokeWidth={3}>
                                {sources.map((source) => <Cell key={source.source} fill={`var(--color-${source.source.toLowerCase()})`} />)}
                            </Pie>
                            <ChartLegend content={<ChartLegendContent />} />
                        </PieChart>
                    </ChartContainer>
                    <div className="flex flex-col gap-3 border-t pt-3">
                        {sources.map((source) => (
                            <div key={source.source} className="flex items-center justify-between gap-3 text-sm">
                                <div className="flex items-center gap-2">
                                    <span className={`size-2 rounded-full ${source.source === "ONLINE" ? "bg-[var(--chart-2)]" : "bg-[var(--chart-4)]"}`} />
                                    <div><p className="font-medium">{source.source === "WALK_IN" ? "Walk-in" : "Online"}</p><p className="text-xs text-muted-foreground">{source.orders} orders</p></div>
                                </div>
                                <MoneyText value={source.revenue} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </DashboardCard>
    );
}
