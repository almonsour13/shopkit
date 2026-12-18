"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import { MoneyText } from "@/shared/components/money-text";
import { STOCK_MOVEMENT_LABELS } from "@/shared/lib/stock-movement";
import type { StockMovementType } from "@/shared/types/stock-movement";

export default function InventoryReportCard({
    from,
    to,
}: {
    from: string;
    to: string;
}) {
    const query = useAdminReports(from, to);
    const movements = query.data?.stockMovements ?? [];

    return (
        <DashboardCard
            title="Inventory"
            query={query}
            action={{ href: "/admin/inventory", label: "Open inventory" }}
        >
            <div className="grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Stock value today
                    </p>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={query.data?.summary.inventoryValue ?? 0} />
                    </p>
                    <p className="text-sm text-muted-foreground">
                        On-hand units at cost. This is a current figure and
                        does not follow the selected dates.
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Stock movements in this period
                    </p>
                    {movements.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No stock movements in this period.
                        </p>
                    ) : (
                        <ul className="divide-y">
                            {movements.map((movement) => (
                                <li
                                    key={movement.type}
                                    className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium">
                                            {STOCK_MOVEMENT_LABELS[
                                                movement.type as StockMovementType
                                            ] ?? movement.type}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {movement.count}{" "}
                                            {movement.count === 1
                                                ? "movement"
                                                : "movements"}
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                                        {movement.units > 0 ? "+" : ""}
                                        {movement.units} units
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </DashboardCard>
    );
}
