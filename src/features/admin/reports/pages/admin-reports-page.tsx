"use client";

import { useMemo, useState } from "react";
import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import { ErrorState } from "@/shared/components/error-state";
import { MoneyText } from "@/shared/components/money-text";
import { StatBlock } from "@/shared/components/stat-block";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { downloadCsv } from "@/shared/lib/download-csv";
import { errorMessage } from "@/shared/lib/api";
import { Banknote, Boxes, ChartNoAxesCombined, Download, ReceiptText } from "lucide-react";

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().slice(0, 10);
};

export default function AdminReportsPage() {
    const [from, setFrom] = useState(daysAgo(29));
    const [to, setTo] = useState(today());
    const query = useAdminReports(from, to);
    const report = query.data;
    const invalidRange = from > to;
    const maxRevenue = useMemo(
        () => Math.max(1, ...(report?.daily.map((point) => point.revenue) ?? [])),
        [report],
    );

    const exportProducts = () => {
        if (!report) return;
        downloadCsv("product-performance", [
            "Product", "SKU", "Units sold", "Revenue", "Cost", "Profit",
        ], report.topProducts.map((item) => [
            item.name, item.sku, item.unitsSold, item.revenue, item.cost, item.profit,
        ]));
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Reports">
                <h1>Reports</h1>
                <Button type="button" variant="outline" size="xl" onClick={exportProducts} disabled={!report}>
                    <Download data-icon="inline-start" aria-hidden /> Export products CSV
                </Button>
            </AdminPageHeader>
            <AdminPageContent>
                <Card className="overflow-hidden">
                    <CardHeader className="border-b bg-transparent">
                        <CardTitle>Date range</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-end">
                        <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                            From
                            <Input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} />
                        </label>
                        <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
                            To
                            <Input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} />
                        </label>
                        <p className="pb-2 text-xs text-muted-foreground">Dates are interpreted as UTC calendar days.</p>
                    </CardContent>
                </Card>

                {invalidRange ? (
                    <p role="alert" className="text-sm text-destructive">The start date must be on or before the end date.</p>
                ) : query.isPending ? (
                    <div className="py-12 text-center text-sm text-muted-foreground">Generating report…</div>
                ) : query.isError ? (
                    <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
                ) : report ? (
                    <>
                        <div className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
                            <StatBlock label="Net revenue" value={<MoneyText value={report.summary.revenue} />} detail="Approved/completed; returns excluded" icon={Banknote} />
                            <StatBlock label="Gross profit" value={<MoneyText value={report.summary.profit} />} detail="Uses order-time unit cost snapshots" icon={ChartNoAxesCombined} />
                            <StatBlock label="Orders" value={report.summary.orders} detail={`${report.summary.unitsSold} units sold`} icon={ReceiptText} />
                            <StatBlock label="Average order value" value={<MoneyText value={report.summary.averageOrderValue} />} detail="Net revenue ÷ counted orders" icon={Boxes} />
                        </div>

                        <div className="grid gap-4 xl:grid-cols-3">
                            <Card className="h-full overflow-hidden xl:col-span-2">
                                <CardHeader className="border-b bg-transparent"><CardTitle>Daily revenue</CardTitle></CardHeader>
                                <CardContent>
                                    {report.daily.length === 0 ? <p className="text-sm text-muted-foreground">No data for this period.</p> : (
                                        <div className="flex h-56 items-end gap-1 overflow-x-auto pb-6">
                                            {report.daily.map((point) => (
                                                <div key={point.date} className="group flex h-full min-w-2 flex-1 flex-col justify-end" title={`${point.date}: ${point.revenue}`}>
                                                    <div className="w-full rounded-t-sm bg-primary/80" style={{ height: `${Math.max(2, point.revenue / maxRevenue * 100)}%` }} />
                                                    <span className="mt-2 -rotate-45 origin-top-left whitespace-nowrap text-[10px] text-muted-foreground">{point.date.slice(5)}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            <Card className="h-full overflow-hidden">
                                <CardHeader className="border-b bg-transparent"><CardTitle>Sales by source</CardTitle></CardHeader>
                                <CardContent className="flex flex-col gap-4">
                                    {report.sources.length === 0 ? <p className="text-sm text-muted-foreground">No sales in this period.</p> : report.sources.map((source) => (
                                        <div key={source.source} className="flex items-center justify-between gap-3 text-sm">
                                            <div><p className="font-medium">{source.source === "WALK_IN" ? "Walk-in" : "Online"}</p><p className="text-xs text-muted-foreground">{source.orders} orders</p></div>
                                            <MoneyText value={source.revenue} />
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="h-full overflow-hidden">
                            <CardHeader className="border-b bg-transparent"><CardTitle>Top products by revenue</CardTitle></CardHeader>
                            <CardContent className="overflow-x-auto">
                                <Table>
                                    <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Units sold</TableHead><TableHead className="text-right">Revenue</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-right">Profit</TableHead></TableRow></TableHeader>
                                    <TableBody>
                                        {report.topProducts.length ? report.topProducts.slice(0, 10).map((item) => (
                                            <TableRow key={item.sku}>
                                                <TableCell><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.sku}</p></TableCell>
                                                <TableCell className="text-right tabular-nums">{item.unitsSold}</TableCell>
                                                <TableCell className="text-right"><MoneyText value={item.revenue} /></TableCell>
                                                <TableCell className="text-right"><MoneyText value={item.cost} /></TableCell>
                                                <TableCell className="text-right"><MoneyText value={item.profit} /></TableCell>
                                            </TableRow>
                                        )) : <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No product sales in this period.</TableCell></TableRow>}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Card className="h-full overflow-hidden">
                                <CardHeader className="border-b bg-transparent"><CardTitle>Inventory valuation</CardTitle></CardHeader>
                                <CardContent>
                                    <p className="text-2xl font-semibold"><MoneyText value={report.summary.inventoryValue} /></p>
                                    <p className="text-sm text-muted-foreground">Current on-hand stock × current product cost</p>
                                </CardContent>
                            </Card>
                            <Card className="h-full overflow-hidden">
                                <CardHeader className="border-b bg-transparent"><CardTitle>Stock movement activity</CardTitle></CardHeader>
                                <CardContent className="flex flex-col gap-3">
                                    {report.stockMovements.length ? report.stockMovements.map((movement) => (
                                        <div key={movement.type} className="flex justify-between gap-3 text-sm">
                                            <span>{movement.type.replaceAll("_", " ")}</span>
                                            <span className="tabular-nums">{movement.count} movements · {movement.units > 0 ? "+" : ""}{movement.units} units</span>
                                        </div>
                                    )) : <p className="text-sm text-muted-foreground">No stock movements in this period.</p>}
                                </CardContent>
                            </Card>
                        </div>
                    </>
                ) : null}
            </AdminPageContent>
        </AdminPage>
    );
}
