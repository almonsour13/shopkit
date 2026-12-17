"use client";

import DashboardCard from "@/features/admin/dashboard/components/dashboard-card";
import { useReportProducts } from "@/features/admin/reports/hooks/use-report-products";
import { MoneyText } from "@/shared/components/money-text";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";

export default function TopProductsCard({ from, to }: { from: string; to: string }) {
    const query = useReportProducts(from, to);
    const products = query.data ?? [];
    return (
        <DashboardCard title="Top products by revenue" query={query} empty={products.length === 0 && "No product sales in this period."}>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Units sold</TableHead><TableHead className="text-right">Revenue</TableHead><TableHead className="text-right">Cost</TableHead><TableHead className="text-right">Profit</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {products.slice(0, 10).map((item) => (
                            <TableRow key={item.sku}>
                                <TableCell><p className="font-medium">{item.name}</p><p className="text-xs text-muted-foreground">{item.sku}</p></TableCell>
                                <TableCell className="text-right tabular-nums">{item.unitsSold}</TableCell>
                                <TableCell className="text-right tabular-nums"><MoneyText value={item.revenue} /></TableCell>
                                <TableCell className="text-right tabular-nums"><MoneyText value={item.cost} /></TableCell>
                                <TableCell className="text-right tabular-nums"><MoneyText value={item.profit} /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </DashboardCard>
    );
}
