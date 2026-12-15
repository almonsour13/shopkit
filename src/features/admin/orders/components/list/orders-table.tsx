import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import type { AdminOrder } from "@/features/admin/orders/hooks/use-admin-orders";
import OrderRow from "@/features/admin/orders/components/list/order-row";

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
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <OrderRow key={order.id} order={order} />
                        ))}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                    {total !== undefined && ` · ${total} orders`}
                </span>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page <= 1 || isFetching}
                        onClick={() => onPageChange(page - 1)}
                    >
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page >= totalPages || isFetching}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
