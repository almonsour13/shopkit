"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import InventoryAttentionCard from "@/features/admin/dashboard/components/inventory-attention-card";
import MetricsGrid from "@/features/admin/dashboard/components/metrics-grid";
import RecentOrdersCard from "@/features/admin/dashboard/components/recent-orders-card";
import RecentStockActivityCard from "@/features/admin/dashboard/components/recent-stock-activity-card";
import SalesTrendCard from "@/features/admin/dashboard/components/sales-trend-card";
import TopProductsCard from "@/features/admin/dashboard/components/top-products-card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useState } from "react";
import type { SalesRange } from "@/features/admin/dashboard/hooks/use-sales-trend";

const RANGES: SalesRange[] = [7, 30, 90];

export default function AdminDashboardPage() {
    const [days, setDays] = useState<SalesRange>(30);

    return (
        <AdminPage>
            <AdminPageHeader title="Dashboard">
                <h1>Dashboard</h1>
            </AdminPageHeader>

            <AdminPageContent>
                <section className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between" aria-label="Dashboard reporting period">
                    <div>
                        <h2 className="text-sm font-medium">Reporting period</h2>
                        <p className="text-sm text-muted-foreground">Sales and order metrics use this window. Product and stock counts show current totals.</p>
                    </div>
                    <Tabs value={String(days)} onValueChange={(value) => setDays(Number(value) as SalesRange)}>
                        <TabsList aria-label="Reporting period">
                            {RANGES.map((range) => <TabsTrigger key={range} value={String(range)}>{range} days</TabsTrigger>)}
                        </TabsList>
                    </Tabs>
                </section>
                <MetricsGrid days={days} />
                <SalesTrendCard days={days} />
                <div className="grid gap-4 lg:grid-cols-2">
                    <InventoryAttentionCard />
                    <RecentOrdersCard />
                    <RecentStockActivityCard />
                    <TopProductsCard days={days} />
                </div>
            </AdminPageContent>
        </AdminPage>
    );
}
