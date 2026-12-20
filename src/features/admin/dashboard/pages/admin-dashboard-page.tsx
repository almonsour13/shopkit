"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import InventoryAttentionCard from "@/features/admin/dashboard/components/inventory-attention-card";
import MetricsGrid from "@/features/admin/dashboard/components/metrics-grid";
import RecentOrdersCard from "@/features/admin/dashboard/components/recent-orders-card";
import RecentStockActivityCard from "@/features/admin/dashboard/components/recent-stock-activity-card";
import SalesTrendCard from "@/features/admin/dashboard/components/sales-trend-card";
import type { SalesRange } from "@/features/admin/dashboard/hooks/use-sales-trend";
import { useHasPermission } from "@/features/auth";
import { buttonVariants } from "@/shared/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const RANGES: SalesRange[] = [7, 30, 90];

// The dashboard answers "what needs my attention today?". Period analysis
// (profit, margins, product performance) lives on the Reports page.
export default function AdminDashboardPage() {
    const [days, setDays] = useState<SalesRange>(30);
    const canUsePos = useHasPermission("pos.use");

    return (
        <AdminPage>
            <AdminPageHeader title="Dashboard">
                <h1>Dashboard</h1>
                <div className="ml-auto flex shrink-0 items-center gap-2">
                    <Tabs
                        value={String(days)}
                        onValueChange={(value) =>
                            setDays(Number(value) as SalesRange)
                        }
                    >
                        <TabsList aria-label="Sales period in days">
                            {RANGES.map((range) => (
                                <TabsTrigger key={range} value={String(range)}>
                                    {range}d
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                    {canUsePos && (
                        <Link
                            href="/admin/pos"
                            aria-label="New sale"
                            className={buttonVariants({ size: "xl" })}
                        >
                            <span className="hidden sm:block">New sale</span>
                            <Plus className="size-5" aria-hidden />
                        </Link>
                    )}
                </div>
            </AdminPageHeader>

            <AdminPageContent contentClassName="gap-4 py-6 sm:py-8">
                <MetricsGrid days={days} />

                <div className="grid items-start gap-4 xl:grid-cols-2">
                    <RecentOrdersCard />
                    <InventoryAttentionCard />
                </div>

                <div className="grid items-start gap-4 xl:grid-cols-12">
                    <section
                        className="min-w-0 xl:col-span-8"
                        aria-label="Sales trend"
                    >
                        <SalesTrendCard days={days} />
                    </section>
                    <section
                        className="min-w-0 xl:col-span-4"
                        aria-label="Recent stock activity"
                    >
                        <RecentStockActivityCard />
                    </section>
                </div>
            </AdminPageContent>
        </AdminPage>
    );
}
