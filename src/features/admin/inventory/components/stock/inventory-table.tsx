// inventory-table.tsx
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
import { cn } from "@/shared/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { InventoryItem } from "@/features/admin/inventory/types";
import InventoryRow from "@/features/admin/inventory/components/stock/inventory-row";

const head =
    "text-xs font-medium uppercase tracking-wide text-muted-foreground";

export default function InventoryTable({
    items,
    page,
    totalPages,
    total,
    isFetching,
    onPageChange,
}: {
    items: InventoryItem[];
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
                            <TableHead className={head}>Status</TableHead>
                            <TableHead className={head}>Stock</TableHead>
                            <TableHead className={head}>Threshold</TableHead>
                            <TableHead className={cn(head, "text-right")}>
                                Action
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableRow className="hover:bg-transparent">
                                <TableCell
                                    colSpan={5}
                                    className="h-24 text-center text-sm text-muted-foreground"
                                >
                                    No products found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            items.map((product) => (
                                <InventoryRow
                                    key={product.id}
                                    product={product}
                                />
                            ))
                        )}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex items-center justify-between gap-2">
                <span className="text-sm tabular-nums text-muted-foreground">
                    Page {page} of {Math.max(totalPages, 1)}
                    {total !== undefined && ` · ${total} products`}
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
