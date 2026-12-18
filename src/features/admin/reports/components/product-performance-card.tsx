"use client";

import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared
import { useAdminReports } from "@/features/admin/reports/hooks/use-admin-reports";
import { marginPercent } from "@/features/admin/reports/report-range";
import { MoneyText } from "@/shared/components/money-text";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";

const LIMIT = 10;

export default function ProductPerformanceCard({
    from,
    to,
}: {
    from: string;
    to: string;
}) {
    const query = useAdminReports(from, to);
    const products = query.data?.topProducts ?? [];

    return (
        <DashboardCard
            title="Product performance"
            query={query}
            empty={
                query.data && products.length === 0 && "No product sales in this period."
            }
            controls={
                products.length > LIMIT ? (
                    <span className="text-sm text-muted-foreground">
                        Top {LIMIT} of {products.length} by revenue
                    </span>
                ) : undefined
            }
        >
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Units</TableHead>
                            <TableHead className="text-right">Revenue</TableHead>
                            <TableHead className="text-right">Profit</TableHead>
                            <TableHead className="text-right">Margin</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.slice(0, LIMIT).map((item) => (
                            <TableRow key={item.sku}>
                                <TableCell>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {item.sku}
                                    </p>
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                    {item.unitsSold}
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                    <MoneyText value={item.revenue} />
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                    <MoneyText value={item.profit} />
                                </TableCell>
                                <TableCell className="text-right tabular-nums">
                                    {marginPercent(item.profit, item.revenue)}%
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </DashboardCard>
    );
}
