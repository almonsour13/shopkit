"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";

const SOURCES = {
    ONLINE: { label: "Online", color: "bg-chart-2" },
    WALK_IN: { label: "Walk-in", color: "bg-chart-4" },
} as const;

export default function SalesBySourceCard({
    from,
    to,
}: {
    from: string;
    to: string;
}) {
    const query = useAdminReports(from, to);
    const sources = query.data?.sources ?? [];
    const total = sources.reduce((sum, source) => sum + source.revenue, 0);

    return (
        <DashboardCard
            title="Sales by source"
            query={query}
            empty={query.data && sources.length === 0 && "No sales in this period."}
        >
            <div className="flex flex-col gap-4">
                <div
                    className="flex h-2 overflow-hidden rounded-full bg-muted"
                    aria-hidden
                >
                    {sources.map((source) => (
                        <div
                            key={source.source}
                            className={SOURCES[source.source].color}
                            style={{
                                width: `${total > 0 ? (source.revenue / total) * 100 : 0}%`,
                            }}
                        />
                    ))}
                </div>

                <ul className="divide-y">
                    {sources.map((source) => {
                        const { label, color } = SOURCES[source.source];
                        const share =
                            total > 0
                                ? Math.round((source.revenue / total) * 100)
                                : 0;

                        return (
                            <li
                                key={source.source}
                                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <span
                                        className={cn(
                                            "size-2.5 shrink-0 rounded-full",
                                            color,
                                        )}
                                        aria-hidden
                                    />
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium">
                                            {label}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {source.orders}{" "}
                                            {source.orders === 1
                                                ? "order"
                                                : "orders"}{" "}
                                            · {share}%
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 text-sm font-semibold tabular-nums">
                                    <MoneyText value={source.revenue} />
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </DashboardCard>
    );
}
