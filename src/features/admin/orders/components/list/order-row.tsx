import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { formatMoney } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "../../constants";
import { AdminOrder } from "../../hooks/use-admin-orders";
const dateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});

export default function OrderRow({ order }: { order: AdminOrder }) {
    return (
        <TableRow>
            <TableCell>
                <Link
                    href={`/admin/orders/${order.number}`}
                    className="font-medium hover:underline"
                >
                    Order #{order.number}
                </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">
                {dateFormat.format(new Date(order.createdAt))}
            </TableCell>
            <TableCell className="tabular-nums text-muted-foreground">
                {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                {formatMoney(order.total)}
            </TableCell>
            <TableCell>
                <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
                {order.reviewedBy?.name ?? "—"}
            </TableCell>
            <TableCell className="text-right">
                <Link
                    href={`/admin/orders/${order.number}`}
                    className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                    })}
                >
                    View
                </Link>
            </TableCell>
        </TableRow>
    );
}
