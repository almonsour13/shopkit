import { TablePagination } from "@/shared/components/table-pagination";
import { MoneyText } from "@/shared/components/money-text";
import { DateText } from "@/shared/components/date-text";
import { Badge } from "@/shared/components/ui/badge";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import type { AdminSale, SaleState } from "@/features/admin/sales/types";
import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import Link from "next/link";

const SALE_STATE_LABELS: Record<SaleState, string> = {
    COMPLETED: "Completed",
    RETURNED: "Returned",
    VOIDED: "Voided",
};

export default function SalesTable({
    sales,
    page,
    totalPages,
    total,
    isFetching,
    onPageChange,
}: {
    sales: AdminSale[];
    page: number;
    totalPages: number;
    total?: number;
    isFetching: boolean;
    onPageChange: (page: number) => void;
}) {
    return (
        <div className={cn("flex flex-col gap-4 transition-opacity", isFetching && "opacity-60")}>
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Sale</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sales.map((sale) => (
                            <TableRow key={sale.id}>
                                <TableCell>
                                    <Link href={`/admin/sales/${sale.number}`} className="font-medium hover:underline">
                                        Sale #{sale.number}
                                    </Link>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    <DateText value={sale.createdAt} />
                                </TableCell>
                                <TableCell>{ORDER_SOURCE_LABELS[sale.source]}</TableCell>
                                <TableCell>{sale.customerName || (sale.source === "WALK_IN" ? "Walk-in customer" : "Online customer")}</TableCell>
                                <TableCell className="tabular-nums text-muted-foreground">
                                    {sale.itemCount} {sale.itemCount === 1 ? "item" : "items"}
                                </TableCell>
                                <TableCell className="font-medium tabular-nums">
                                    <MoneyText value={sale.total} />
                                </TableCell>
                                <TableCell>
                                    <Badge variant={sale.saleState === "VOIDED" ? "destructive" : "secondary"}>
                                        {SALE_STATE_LABELS[sale.saleState]}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link href={`/admin/sales/${sale.number}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                                        View
                                    </Link>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
            <TablePagination
                page={page}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={onPageChange}
                total={total}
                itemLabel="sales"
            />
        </div>
    );
}
