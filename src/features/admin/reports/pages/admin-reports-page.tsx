"use client";

import { useState } from "react";
import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import DailyRevenueCard from "@/features/admin/reports/components/daily-revenue-card";
import InventoryValuationCard from "@/features/admin/reports/components/inventory-valuation-card";
import ReportDateFilter from "@/features/admin/reports/components/report-date-filter";
import ReportSummaryCards from "@/features/admin/reports/components/report-summary-cards";
import SalesBySourceCard from "@/features/admin/reports/components/sales-by-source-card";
import StockMovementCard from "@/features/admin/reports/components/stock-movement-card";
import TopProductsCard from "@/features/admin/reports/components/top-products-card";
import { useReportProducts } from "@/features/admin/reports/hooks/use-report-products";
import { ErrorState } from "@/shared/components/error-state";
import { Button } from "@/shared/components/ui/button";
import { downloadCsv } from "@/shared/lib/download-csv";
import { Download } from "lucide-react";

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().slice(0, 10);
};

export default function AdminReportsPage() {
    const [from, setFrom] = useState(daysAgo(29));
    const [to, setTo] = useState(today());
    const productsQuery = useReportProducts(from, to);
    const invalidRange = from > to;

    const exportProducts = () => {
        const products = productsQuery.data;
        if (!products) return;

        downloadCsv("product-performance", [
            "Product", "SKU", "Units sold", "Revenue", "Cost", "Profit",
        ], products.map((item) => [
            item.name, item.sku, item.unitsSold, item.revenue, item.cost, item.profit,
        ]));
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Reports">
                <h1>Reports</h1>
                <Button type="button" variant="outline" size="xl" onClick={exportProducts} disabled={!productsQuery.data}>
                    <Download data-icon="inline-start" aria-hidden />
                    Export products CSV
                </Button>
            </AdminPageHeader>
            <AdminPageContent>
                <ReportDateFilter
                    from={from}
                    to={to}
                    onFromChange={setFrom}
                    onToChange={setTo}
                />

                {invalidRange ? (
                    <ErrorState message="The start date must be on or before the end date." />
                ) : (
                    <>
                        <ReportSummaryCards from={from} to={to} />

                        <div className="grid items-stretch gap-4 xl:grid-cols-12">
                            <section className="min-w-0 xl:col-span-8" aria-label="Daily revenue report">
                                <DailyRevenueCard from={from} to={to} />
                            </section>
                            <section className="min-w-0 xl:col-span-4" aria-label="Sales by source report">
                                <SalesBySourceCard from={from} to={to} />
                            </section>
                        </div>

                        <TopProductsCard from={from} to={to} />

                        <div className="grid items-stretch gap-4 md:grid-cols-2">
                            <InventoryValuationCard from={from} to={to} />
                            <StockMovementCard from={from} to={to} />
                        </div>
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
