import { IconBadge } from "@/shared/components/icon-badge";
import { TableEmptyRow } from "@/shared/components/table-empty-row";
import { TablePagination } from "@/shared/components/table-pagination";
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
} from "lucide-react";
import Link from "next/link";
import { STOCK_MOVEMENT_LABELS } from "@/features/admin/inventory/constants";
import type { StockMovementItem } from "@/features/admin/inventory/hooks/use-admin-stock-movements";

type MovementRowProps = {
    m: StockMovementItem;
};

function MovementRow({ m }: MovementRowProps) {
    const added = m.delta >= 0;
    const Icon = added ? ArrowUpRight : ArrowDownRight;

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <IconBadge
                        icon={Icon}
                        size="sm"
                        tone={added ? "soft" : "destructive"}
                    />
                    <div className="flex min-w-0 flex-col gap-1">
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
                            ? "text-primary"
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
            {/* Reset Card padding so the table aligns with the card border. */}
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">
                                Change
                            </TableHead>
                            <TableHead>Note</TableHead>
                            <TableHead>By</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableEmptyRow colSpan={4}>
                                No stock movements found.
                            </TableEmptyRow>
                        ) : (
                            items.map((m) => <MovementRow key={m.id} m={m} />)
                        )}
                    </TableBody>
                </Table>
            </Card>

            <TablePagination
                page={page}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={onPageChange}
                total={total}
                itemLabel="movements"
            />
        </div>
    );
}
