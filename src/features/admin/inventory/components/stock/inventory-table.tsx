// inventory-table.tsx
import { TableEmptyRow } from "@/shared/components/table-empty-row";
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
import type { InventoryItem } from "@/features/admin/inventory/types";
import InventoryRow from "@/features/admin/inventory/components/stock/inventory-row";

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
            {/* Reset Card padding so the table aligns with the card border. */}
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Product</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Threshold</TableHead>
                            <TableHead className="text-right">
                                Action
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.length === 0 ? (
                            <TableEmptyRow colSpan={5}>
                                No products found.
                            </TableEmptyRow>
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

            <TablePagination
                page={page}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={onPageChange}
                total={total}
                itemLabel="products"
            />
        </div>
    );
}
