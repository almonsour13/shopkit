"use client";

import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import SaleActionDialog from "@/features/admin/sales/components/sale-action-dialog";
import {
    ONLINE_SALE_ACTIONS_NOTE,
    SALE_STATE_LABELS,
    SALE_STATUS_STYLES
} from "@/features/admin/sales/constants";
import type { AdminSale, SaleAction } from "@/features/admin/sales/types";
import { useHasPermission } from "@/features/auth";
import { DateText } from "@/shared/components/date-text";
import { MoneyText } from "@/shared/components/money-text";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { getPermissionLabel } from "@/shared/lib/permissions";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { useState } from "react";

export default function SaleRow({ sale }: { sale: AdminSale }) {
    const [action, setAction] = useState<SaleAction | null>(null);
    const canManageSales = useHasPermission("sales.manage");
    const voided = sale.saleState === "VOIDED";
    const actionable =
        sale.saleState === "COMPLETED" && sale.source === "WALK_IN";
    const canManage = actionable && canManageSales;

    const noActionReason = canManage
        ? null
        : sale.saleState !== "COMPLETED"
          ? `This sale is already ${SALE_STATE_LABELS[sale.saleState].toLowerCase()}.`
          : sale.source === "ONLINE"
            ? ONLINE_SALE_ACTIONS_NOTE
            : `Your role doesn't include "${getPermissionLabel("sales.manage")}".`;

    // A voided sale no longer counts, so its amounts are shown struck through.
    const amountClass = cn(
        "text-right tabular-nums",
        voided && "text-muted-foreground line-through",
    );

    return (
        <>
            <TableRow>
                <TableCell>
                    <Link
                        href={`/admin/sales/${sale.number}`}
                        className="font-medium hover:underline"
                    >
                        Sale #{sale.number}
                    </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                    {sale.completedAt ? (
                        <DateText value={sale.completedAt} />
                    ) : (
                        "—"
                    )}
                </TableCell>
                <TableCell>{ORDER_SOURCE_LABELS[sale.source]}</TableCell>
                <TableCell>
                    {sale.customerName ||
                        (sale.source === "WALK_IN"
                            ? "Walk-in customer"
                            : "Online customer")}
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                    {sale.itemCount} {sale.itemCount === 1 ? "item" : "items"}
                </TableCell>
                <TableCell className={cn(amountClass, "font-medium")}>
                    <MoneyText value={sale.total} />
                </TableCell>
                <TableCell className={cn(amountClass, "text-muted-foreground")}>
                    <MoneyText value={sale.cost} />
                </TableCell>
                <TableCell
                    className={cn(
                        amountClass,
                        !voided && sale.profit < 0 && "text-destructive",
                    )}
                >
                    <MoneyText value={sale.profit} />
                </TableCell>
                <TableCell>
                    <Badge className={cn(SALE_STATUS_STYLES[sale.saleState])}>
                        {SALE_STATE_LABELS[sale.saleState]}
                    </Badge>
                </TableCell>
                <TableCell>
                    {canManage ? (
                        <div className="flex items-center justify-end gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setAction("RETURN")}
                            >
                                Return
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="text-destructive hover:text-destructive"
                                onClick={() => setAction("VOID")}
                            >
                                Void
                            </Button>
                        </div>
                    ) : (
                        // Say why there is nothing to click, instead of a bare dash.
                        <span
                            className="text-muted-foreground"
                            title={noActionReason ?? undefined}
                        >
                            <span aria-hidden="true">—</span>
                            <span className="sr-only">{noActionReason}</span>
                        </span>
                    )}
                </TableCell>
            </TableRow>
            {canManageSales && (
                <SaleActionDialog
                    number={sale.number}
                    action={action}
                    onClose={() => setAction(null)}
                />
            )}
        </>
    );
}
