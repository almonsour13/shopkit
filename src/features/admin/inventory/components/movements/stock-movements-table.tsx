import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { DateText } from "@/shared/components/date-text";
import { cn } from "@/shared/lib/utils";
import {
    ArrowDownRight,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { STOCK_MOVEMENT_LABELS } from "@/features/admin/inventory/constants";
import type { StockMovementItem } from "@/features/admin/inventory/hooks/use-admin-stock-movements";

const head =
    "text-xs font-medium uppercase tracking-wide text-muted-foreground";

function MovementRow({ m }: { m: StockMovementItem }) {
    const added = m.delta >= 0;
    const Icon = added ? ArrowUpRight : ArrowDownRight;

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <span
                        className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full",
                            added
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                                : "bg-destructive/10 text-destructive",
                        )}
                        aria-hidden
                    >
                        <Icon className="size-4" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                        {m.product.slug ? (
                            <Link
                                href={`/admin/products/${m.product.slug}`}
                                className="truncate font-medium hover:underline"
                            >
                                {m.product.name}
                            </Link>
                        ) : (
                            <span className="truncate font-medium">
                                {m.product.name}
                            </span>
                        )}
                        <span className="truncate text-xs text-muted-foreground">
                            <span className="font-mono">{m.product.sku}</span>
                            {!m.product.slug && " · Product removed"}
                            {" · "}
                            {STOCK_MOVEMENT_LABELS[m.type]}
                        </span>
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-right">
                <p
                    className={cn(
                        "text-base font-semibold tabular-nums",
                        added
                            ? "text-emerald-600 dark:text-emerald-500"
                            : "text-destructive",
                    )}
                >
                    {added ? `+${m.delta}` : m.delta}
                </p>
                <p className="text-xs tabular-nums text-muted-foreground">
                    {m.stockAfter} in stock
                </p>
            </TableCell>
            <TableCell className="max-w-xs">
                {m.note ? (
                    <p className="truncate text-sm" title={m.note}>
                        {m.note}
                    </p>
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap text-sm">
                <p>{m.createdBy?.name ?? "—"}</p>
                <p className="text-xs text-muted-foreground">
                    <DateText value={m.createdAt} />
                </p>
            </TableCell>
        </TableRow>
    );
}

export default function StockMovementsTable({
    items,
    page,
    totalPages,
    total,
    isFetching,
    onPageChange,
}: {
    items: StockMovementItem[];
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
                            <TableHead className={head}>Product</TableHead>
                            <TableHead className={cn(head, "text-right")}>
                                Change
                            </TableHead>
                            <TableHead className={head}>Note</TableHead>
                            <TableHead className={head}>By</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow className="hover:bg-transparent">
                                <TableCell
                                    colSpan={4}
                                    className="h-24 text-center text-sm text-muted-foreground"
                                >
                                    No stock movements found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((m) => <MovementRow key={m.id} m={m} />)
                        )}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex items-center justify-between gap-2">
                <span className="text-sm tabular-nums text-muted-foreground">
                    Page {page} of {Math.max(totalPages, 1)}
                    {total !== undefined && ` · ${total} movements`}
                </span>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page <= 1 || isFetching}
                        onClick={() => onPageChange(page - 1)}
                    >
                        <ChevronLeft className="size-4" aria-hidden />
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page >= totalPages || isFetching}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                        <ChevronRight className="size-4" aria-hidden />
                    </Button>
                </div>
            </div>
        </div>
    );
}
