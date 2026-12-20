"use client";

import {
    isOrderEditable,
    ORDER_SOURCE_LABELS,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
} from "@/features/admin/orders/constants";
import type { AdminOrder } from "@/features/admin/orders/hooks/use-admin-orders";
import { useHasPermission } from "@/features/auth";
import { DateText } from "@/shared/components/date-text";
import { MoneyText } from "@/shared/components/money-text";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";

type OrderRowProps = {
    order: AdminOrder;
};

export default function OrderRow({ order }: OrderRowProps) {
    const canManage = useHasPermission("orders.manage");

    return (
        <TableRow>
            <TableCell>
                <div className="flex flex-col items-start gap-1">
                    <Link
                        href={`/admin/orders/${order.number}`}
                        className="font-medium hover:underline"
                    >
                        Order #{order.number}
                    </Link>
                    <Badge variant="outline">
                        {ORDER_SOURCE_LABELS[order.source]}
                    </Badge>
                </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
                <DateText value={order.createdAt} />
            </TableCell>
            <TableCell className="tabular-nums text-muted-foreground">
                {order.itemCount} {order.itemCount === 1 ? "item" : "items"}
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                <MoneyText value={order.total} />
            </TableCell>
            <TableCell>
                <div className="flex flex-col items-start gap-1">
                    <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>
                        {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                    {order.returnedAt && (
                        <Badge
                            variant="outline"
                            className="bg-muted text-muted-foreground"
                        >
                            Returned
                        </Badge>
                    )}
                </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
                {order.reviewedBy?.name ?? "—"}
            </TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                    {canManage && isOrderEditable(order.status) && (
                        <Link
                            href={`/admin/orders/${order.number}/edit`}
                            className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                            })}
                        >
                            Edit
                        </Link>
                    )}
                    <Link
                        href={`/admin/orders/${order.number}`}
                        className={buttonVariants({
                            variant: "outline",
                            size: "sm",
                        })}
                    >
                        View
                    </Link>
                </div>
            </TableCell>
        </TableRow>
    );
}
