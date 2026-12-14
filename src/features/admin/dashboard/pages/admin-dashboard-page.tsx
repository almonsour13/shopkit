"use client";

import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import InventoryAttentionCard from "../components/inventory-attention-card";
import MetricsGrid from "../components/metrics-grid";
import RecentOrdersCard from "../components/recent-orders-card";
import RecentStockActivityCard from "../components/recent-stock-activity-card";
import SalesTrendCard from "../components/sales-trend-card";
import TopProductsCard from "../components/top-products-card";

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
