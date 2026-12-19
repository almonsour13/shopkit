import type { AdminSale } from "@/features/admin/sales/types";
import { TablePagination } from "@/shared/components/table-pagination";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import SaleRow from "@/features/admin/sales/components/sale-row";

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
        <div
            className={cn(
                "flex flex-col gap-4 transition-opacity",
                isFetching && "opacity-60",
            )}
        >
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Sale</TableHead>
                            <TableHead>Date sold</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Cost</TableHead>
                            <TableHead className="text-right">Profit</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sales.map((sale) => (
                            <SaleRow key={sale.id} sale={sale} />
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
            />
        </div>
    );
}
