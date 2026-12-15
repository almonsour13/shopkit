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

export default function AdminDashboardPage() {
    return (
        <AdminPage>
            <AdminPageHeader title="Dashboard">
                <h1>Dashboard</h1>
            </AdminPageHeader>

            <AdminPageContent>
                <MetricsGrid />
                <SalesTrendCard />
                <div className="grid gap-4 lg:grid-cols-2">
                    <InventoryAttentionCard />
                    <RecentOrdersCard />
                    <RecentStockActivityCard />
                    <TopProductsCard />
                </div>
            </AdminPageContent>
        </AdminPage>
    );
}
