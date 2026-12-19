"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import InventoryReportCard from "@/features/admin/reports/components/inventory-report-card";
import ProductPerformanceCard from "@/features/admin/reports/components/product-performance-card";
import ReportDateFilter from "@/features/admin/reports/components/report-date-filter";
import ReportSummaryCards from "@/features/admin/reports/components/report-summary-cards";
import RevenueProfitCard from "@/features/admin/reports/components/revenue-profit-card";
import SalesBySourceCard from "@/features/admin/reports/components/sales-by-source-card";
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import {
    lastDays,
    marginPercent,
    type ReportRange,
} from "@/features/admin/reports/report-range";
import { ErrorState } from "@/shared/components/error-state";
import { Button } from "@/shared/components/ui/button";
import { downloadCsv } from "@/shared/lib/download-csv";
import { Download } from "lucide-react";
import { useState } from "react";

// Reports answer "how did the business do over this period?". Day-to-day
// work (orders to review, stock to restock) lives on the Dashboard.
export default function AdminReportsPage() {
    const [range, setRange] = useState<ReportRange>(() => lastDays(30));
    const { from, to } = range;
    const invalidRange = !from || !to || from > to;
    const report = useAdminReports(from, to);

    const exportProducts = () => {
        const products = report.data?.topProducts;
        if (!products) return;

        downloadCsv(
            `product-performance-${from}-to-${to}`,
            ["Product", "SKU", "Units sold", "Revenue", "Cost", "Profit", "Margin %"],
            products.map((item) => [
                item.name,
                item.sku,
                item.unitsSold,
                item.revenue,
                item.cost,
                item.profit,
                marginPercent(item.profit, item.revenue),
            ]),
        );
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Reports">
                <h1>Reports</h1>
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    className="ml-auto shrink-0"
                    title="Download the product performance table for these dates as a CSV file"
                    onClick={exportProducts}
                    disabled={!report.data || invalidRange}
                >
                    <Download data-icon="inline-start" aria-hidden />
                    Export CSV
                </Button>
            </AdminPageHeader>

            <AdminPageContent contentClassName="gap-4 py-6 sm:py-8">
                <ReportDateFilter range={range} onChange={setRange} />

                {invalidRange ? (
                    <ErrorState message="The start date must be on or before the end date." />
                ) : (
                    <>
                        <ReportSummaryCards from={from} to={to} />

                        <div className="grid items-start gap-4 xl:grid-cols-12">
                            <section
                                className="min-w-0 xl:col-span-8"
                                aria-label="Revenue and profit"
                            >
                                <RevenueProfitCard from={from} to={to} />
                            </section>
                            <section
                                className="min-w-0 xl:col-span-4"
                                aria-label="Sales by source"
                            >
                                <SalesBySourceCard from={from} to={to} />
                            </section>
                        </div>

                        <ProductPerformanceCard from={from} to={to} />
                        <InventoryReportCard from={from} to={to} />
                    </>
                )}
            </AdminPageContent>
        </AdminPage>
    );
}
