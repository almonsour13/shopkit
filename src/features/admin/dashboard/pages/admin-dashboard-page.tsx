"use client";

import AdminPageHeader from "@/layouts/admin/admin-page-header";
import InventoryAttentionCard from "../components/inventory-attention-card";
import MetricsGrid from "../components/metrics-grid";
import RecentOrdersCard from "../components/recent-orders-card";
import RecentStockActivityCard from "../components/recent-stock-activity-card";
import SalesTrendCard from "../components/sales-trend-card";
import TopProductsCard from "../components/top-products-card";

export default function AdminDashboardPage() {
    return (
        <section className="flex flex-col">
            <AdminPageHeader title="Dashboard">
                <h1>Dashboard</h1>
            </AdminPageHeader>

            <div className="flex flex-1 flex-col gap-4 p-4">
                <MetricsGrid />
                <SalesTrendCard />
                <div className="grid gap-4 lg:grid-cols-2">
                    <InventoryAttentionCard />
                    <RecentOrdersCard />
                    <RecentStockActivityCard />
                    <TopProductsCard />
                </div>
            </div>
        </section>
    );
}
