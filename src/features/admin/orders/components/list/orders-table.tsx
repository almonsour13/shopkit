import OrderRow from "@/features/admin/orders/components/list/order-row";
import type { AdminOrder } from "@/features/admin/orders/hooks/use-admin-orders";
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

export default function OrdersTable({
    orders,
    page,
    totalPages,
    total,
    isFetching,
    onPageChange,
}: {
    orders: AdminOrder[];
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
            {/* Reset Card padding so the table aligns with the card border. */}
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order</TableHead>
                            <TableHead>Placed</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Reviewed by</TableHead>
                            <TableHead className="text-right">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <OrderRow key={order.id} order={order} />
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
