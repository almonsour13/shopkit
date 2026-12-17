"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useReportStockMovements } from "@/features/admin/reports/hooks/use-report-stock-movements";

export default function StockMovementCard({ from, to }: { from: string; to: string }) {
    const query = useReportStockMovements(from, to);
    const movements = query.data ?? [];
    return (
        <DashboardCard title="Stock movement activity" query={query} empty={movements.length === 0 && "No stock movements in this period."}>
            <div className="flex flex-col divide-y">
                {movements.map((movement) => (
                    <div key={movement.type} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="min-w-0"><p className="text-sm font-medium capitalize">{movement.type.replaceAll("_", " ").toLowerCase()}</p><p className="text-xs text-muted-foreground">{movement.count} {movement.count === 1 ? "movement" : "movements"}</p></div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">{movement.units > 0 ? "+" : ""}{movement.units} units</span>
                    </div>
                ))}
            </div>
        </DashboardCard>
    );
}
