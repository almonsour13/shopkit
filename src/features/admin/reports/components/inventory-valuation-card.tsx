"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useReportInventory } from "@/features/admin/reports/hooks/use-report-inventory";
import { MoneyText } from "@/shared/components/money-text";
import { Boxes } from "lucide-react";

export default function InventoryValuationCard({ from, to }: { from: string; to: string }) {
    const query = useReportInventory(from, to);
    return (
        <DashboardCard title="Inventory valuation" query={query}>
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Boxes className="size-5" /></div>
                <div className="min-w-0">
                    <p className="text-2xl font-semibold tracking-tight tabular-nums"><MoneyText value={query.data ?? 0} /></p>
                    <p className="mt-1 text-sm text-muted-foreground">Current on-hand stock multiplied by current product cost.</p>
                </div>
            </div>
        </DashboardCard>
    );
}
