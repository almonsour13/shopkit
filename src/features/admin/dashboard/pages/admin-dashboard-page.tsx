"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import InventoryAttentionCard from "@/features/admin/dashboard/components/inventory-attention-card";
import MetricsGrid from "@/features/admin/dashboard/components/metrics-grid";
import RecentOrdersCard from "@/features/admin/dashboard/components/recent-orders-card";
import RecentStockActivityCard from "@/features/admin/dashboard/components/recent-stock-activity-card";
import SalesTrendCard from "@/features/admin/dashboard/components/sales-trend-card";
import TopProductsCard from "@/features/admin/dashboard/components/top-products-card";
import type { SalesRange } from "@/features/admin/dashboard/hooks/use-sales-trend";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { useState } from "react";

const RANGES: SalesRange[] = [7, 30, 90];

export default function AdminDashboardPage() {
    const [days, setDays] = useState<SalesRange>(30);

    return (
        <AdminPage>
            <AdminPageHeader title="Dashboard">
                <h1>Dashboard</h1>
            </AdminPageHeader>

            <AdminPageContent contentClassName="gap-4 py-6 sm:py-8">
                <section
                    className="flex flex-col gap-4 rounded-md border bg-card px-4 py-4  sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    aria-label="Dashboard reporting period"
                >
                    <div className="flex flex-col gap-1">
                        <h2 className="text-sm font-semibold tracking-tight">
                            Reporting period
                        </h2>
                        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                            Sales and orders use this window. Product and stock
                            counts show current totals.
                        </p>
                    </div>
                    <Tabs
                        value={String(days)}
                        onValueChange={(value) =>
                            setDays(Number(value) as SalesRange)
                        }
                    >
                        <TabsList
                            aria-label="Reporting period"
                            className="w-full sm:w-auto"
                        >
                            {RANGES.map((range) => (
                                <TabsTrigger
                                    key={range}
                                    value={String(range)}
                                    className="flex-1 sm:flex-none"
                                >
                                    {range} days
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                </section>

                <MetricsGrid days={days} />

                <div className="grid items-stretch gap-4 xl:grid-cols-12">
                    <section
                        className="min-w-0 xl:col-span-8"
                        aria-label="Sales performance"
                    >
                        <SalesTrendCard days={days} />
                    </section>
                    <section
                        className="min-w-0 xl:col-span-4"
                        aria-label="Inventory requiring attention"
                    >
                        <InventoryAttentionCard />
                    </section>
                </div>

                <div className="grid gap-4 xl:grid-cols-3">
                    <RecentOrdersCard />
                    <TopProductsCard days={days} />
                    <RecentStockActivityCard />
                </div>
            </AdminPageContent>
        </AdminPage>
    );
}
