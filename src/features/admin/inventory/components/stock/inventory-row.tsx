// inventory-row.tsx
import { ProductImage } from "@/shared/components/product-image";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import { PackagePlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import { STATUS_LABELS, STATUS_STYLES } from "@/features/admin/product/constants";
import { getStockState, STOCK_STATE_STYLES } from "@/features/admin/inventory/constants";
import type { InventoryItem } from "@/features/admin/inventory/types";

function StockLevel({
    stocks,
    lowStockAt,
}: Pick<InventoryItem, "stocks" | "lowStockAt">) {
    const state = getStockState(stocks, lowStockAt);
    const style = STOCK_STATE_STYLES[state];

    // the bar is full at 3x the threshold; the tick marks the threshold itself
    const scale = Math.max(lowStockAt * 3, 1);
    const percent = Math.min(100, Math.round((stocks / scale) * 100));
    const thresholdAt = Math.min(100, (lowStockAt / scale) * 100);

    return (
        <div className="flex min-w-36 flex-col gap-1.5">
            <div className="flex items-baseline gap-2">
                <span
                    className={cn(
                        "text-base font-semibold tabular-nums",
                        state !== "ok" && style.text,
                    )}
                >
                    {stocks}
                </span>
                {style.label && (
                    <span className={cn("text-xs font-medium", style.text)}>
                        {style.label}
                    </span>
                )}
            </div>
            <div className="relative">
                <div
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label="Stock level"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                >
                    <div
                        className={cn(
                            "h-full rounded-full transition-[width]",
                            style.bgColor,
                        )}
                        style={{ width: `${percent}%` }}
                    />
                </div>
                {lowStockAt > 0 && (
                    <span
                        className="absolute -top-0.5 h-2.5 w-px bg-foreground/40"
                        style={{ left: `${thresholdAt}%` }}
                        aria-hidden
                    />
                )}
            </div>
        </div>
    );
}

export default function InventoryRow({ product }: { product: InventoryItem }) {
    const [stockOpen, setStockOpen] = useState(false);

    const state = getStockState(product.stocks, product.lowStockAt);
    // units needed to rise above the low-stock threshold
    const need = Math.max(0, product.lowStockAt + 1 - product.stocks);

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <ProductImage
                        src={product.images?.[0]?.url}
                        className="size-11 shrink-0 rounded-md"
                        iconClassName="size-4"
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <Link
                            href={`/admin/products/${product.slug}`}
                            className="truncate font-medium hover:underline"
                        >
                            {product.name}
                        </Link>
                        <span className="truncate text-xs text-muted-foreground">
                            <span className="font-mono">{product.sku}</span>
                            {product.category?.name && (
                                <> · {product.category.name}</>
                            )}
                        </span>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <Badge className={cn(STATUS_STYLES[product.status])}>
                    {STATUS_LABELS[product.status]}
                </Badge>
            </TableCell>
            <TableCell>
                <StockLevel
                    stocks={product.stocks}
                    lowStockAt={product.lowStockAt}
                />
            </TableCell>
            <TableCell className="tabular-nums">
                <span className="text-muted-foreground">
                    Alert at {product.lowStockAt}
                </span>
                {need > 0 && (
                    <span className="block text-xs font-medium text-amber-600 dark:text-amber-500">
                        Add {need}+ to clear
                    </span>
                )}
            </TableCell>
            <TableCell className="text-right">
                <Button
                    size="sm"
                    variant={state === "ok" ? "outline" : "default"}
                    onClick={() => setStockOpen(true)}
                    aria-label={`Add stock for ${product.name}`}
                >
                    <PackagePlus className="size-4" aria-hidden />
                    Add stock
                </Button>
                <AddStockDialog
                    product={product}
                    open={stockOpen}
                    onOpenChange={setStockOpen}
                />
            </TableCell>
        </TableRow>
    );
}
