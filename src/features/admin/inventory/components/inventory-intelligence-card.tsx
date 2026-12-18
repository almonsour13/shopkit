"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useInventoryIntelligence } from "@/features/admin/inventory/hooks/use-inventory-intelligence";
import { AlertTriangle, PackageCheck } from "lucide-react";

function formatDays(days: number) {
    if (days < 1) return "Less than 1 day";
    if (days < 2) return "About 1 day";
    return `About ${Math.floor(days)} days`;
}

export default function InventoryIntelligenceCard() {
    const query = useInventoryIntelligence();
    const items = query.data?.data ?? [];

    return (
        <DashboardCard
            title="Restock recommendations"
            query={query}
        >
            <div className="flex flex-col gap-3">
                <p className="text-xs text-muted-foreground">
                    Based on approved and completed sales over the last 30 days. Target stock coverage: 30 days.
                </p>
                {items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No active products are projected to run low within the next 30 days.</p>
                ) : items.slice(0, 8).map((item) => {
                    const urgent = item.daysOfStock <= 7;
                    return (
                        <div key={item.id} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    {urgent ? (
                                        <AlertTriangle className="size-4 shrink-0 text-destructive" aria-label="Urgent restock" />
                                    ) : (
                                        <PackageCheck className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                                    )}
                                    <p className="truncate font-medium">{item.name}</p>
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {item.sku} · {item.unitsSold} sold · {item.averageDailySales.toFixed(2)} units/day
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-4 text-sm">
                                <div>
                                    <p className="text-xs text-muted-foreground">Stock left</p>
                                    <p className="font-medium tabular-nums">{formatDays(item.daysOfStock)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground">Suggested restock</p>
                                    <p className="font-semibold tabular-nums">+{item.recommendedRestock} units</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {items.length > 8 && (
                    <p className="text-xs text-muted-foreground">
                        Showing 8 of {items.length} products that need restocking.
                    </p>
                )}
            </div>
        </DashboardCard>
    );
}
