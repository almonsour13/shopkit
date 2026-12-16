import { ORDER_SOURCE_LABELS } from "@/features/admin/orders/constants";
import {
    SALE_STATE_BADGE_VARIANT,
    SALE_STATE_LABELS,
} from "@/features/admin/sales/constants";
import type { AdminSale } from "@/features/admin/sales/types";
import { DateText } from "@/shared/components/date-text";
import { MoneyText } from "@/shared/components/money-text";
import { Badge } from "@/shared/components/ui/badge";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";

export default function SaleRow({ sale }: { sale: AdminSale }) {
    const voided = sale.saleState === "VOIDED";

    // A voided sale no longer counts, so its amounts are shown struck through.
    const amountClass = cn(
        "text-right tabular-nums",
        voided && "text-muted-foreground line-through",
    );

    return (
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
                {sale.completedAt ? <DateText value={sale.completedAt} /> : "—"}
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
                <Badge variant={SALE_STATE_BADGE_VARIANT[sale.saleState]}>
                    {SALE_STATE_LABELS[sale.saleState]}
                </Badge>
            </TableCell>
        </TableRow>
    );
}
