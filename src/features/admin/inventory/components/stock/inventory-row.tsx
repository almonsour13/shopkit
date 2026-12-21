// inventory-row.tsx
"use client";

import { useHasPermission } from "@/features/auth";
import { ProductImage } from "@/shared/components/product-image";
import { StockBar } from "@/shared/components/stock-bar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { getPermissionLabel } from "@/shared/lib/permissions";
import { cn } from "@/shared/lib/utils";
import { ClipboardCheck, PackagePlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import StockAuditDialog from "@/features/admin/inventory/components/stock/stock-audit-dialog";
import { STATUS_LABELS, STATUS_STYLES } from "@/features/admin/product/constants";
import { getStockState, STOCK_STATE_STYLES } from "@/features/admin/inventory/constants";
import type { InventoryItem } from "@/features/admin/inventory/types";

type StockLevelProps = Pick<InventoryItem, "stocks" | "lowStockAt"> & {
    productName: string;
};

function StockLevel({ stocks, lowStockAt, productName }: StockLevelProps) {
    const state = getStockState(stocks, lowStockAt);
    const style = STOCK_STATE_STYLES[state];

    return (
        <div className="flex min-w-36 flex-col gap-2">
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
            <StockBar
                stocks={stocks}
                lowStockAt={lowStockAt}
                label={`Stock level for ${productName}`}
                showThreshold
            />
        </div>
    );
}

type InventoryRowProps = {
    product: InventoryItem;
};

export default function InventoryRow({ product }: InventoryRowProps) {
    const [stockOpen, setStockOpen] = useState(false);
    const [auditOpen, setAuditOpen] = useState(false);
    const canManage = useHasPermission("inventory.manage");
    const canViewProducts = useHasPermission("products.view");
    const manageDeniedReason = `Your role doesn't include "${getPermissionLabel("inventory.manage")}".`;

    const state = getStockState(product.stocks, product.lowStockAt);
    // units needed to rise above the low-stock threshold
    const need = Math.max(0, product.lowStockAt + 1 - product.stocks);
    const hasVariantLabel = product.variantLabel !== "Default";

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <ProductImage
                        src={product.images?.[0]?.url}
                        className="size-10 shrink-0 rounded-md"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        {canViewProducts ? (
                            <Link
                                href={`/admin/products/${product.slug}`}
                                className="truncate font-medium hover:underline"
                            >
                                {product.name}
                            </Link>
                        ) : (
                            <span className="truncate font-medium">
                                {product.name}
                            </span>
                        )}
                        <span className="truncate text-xs text-muted-foreground">
                            {hasVariantLabel && (
                                <Badge variant="outline" className="mr-1.5">
                                    {product.variantLabel}
                                </Badge>
                            )}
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
                    productName={product.name}
                />
            </TableCell>
            <TableCell className="tabular-nums">
                <span className="text-muted-foreground">
                    Alert at {product.lowStockAt}
                </span>
                {need > 0 && (
                    <span className="block text-xs font-medium text-secondary-foreground">
                        Add {need}+ to clear
                    </span>
                )}
            </TableCell>
            <TableCell className="text-right">
                {canManage ? (
                    <>
                        <div className="flex justify-end gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setAuditOpen(true)}
                                aria-label={`Count stock for ${product.name}`}
                            >
                                <ClipboardCheck
                                    data-icon="inline-start"
                                    aria-hidden
                                />
                                Count stock
                            </Button>
                            <Button
                                size="sm"
                                variant={state === "ok" ? "outline" : "default"}
                                onClick={() => setStockOpen(true)}
                                aria-label={`Add stock for ${product.name}`}
                            >
                                <PackagePlus
                                    data-icon="inline-start"
                                    aria-hidden
                                />
                                Add stock
                            </Button>
                        </div>
                        <AddStockDialog
                            product={{
                                id: product.productId,
                                name: product.name,
                                stocks: product.stocks,
                                lowStockAt: product.lowStockAt,
                            }}
                            variantId={product.variantId}
                            variantLabel={product.variantLabel}
                            open={stockOpen}
                            onOpenChange={setStockOpen}
                        />
                        <StockAuditDialog
                            product={{
                                id: product.id,
                                targetId: product.productId,
                                variantId: product.variantId,
                                variantLabel: product.variantLabel,
                                name: product.name,
                                sku: product.sku,
                                stocks: product.stocks,
                                lowStockAt: product.lowStockAt,
                            }}
                            open={auditOpen}
                            onOpenChange={setAuditOpen}
                        />
                    </>
                ) : (
                    <span
                        className="text-muted-foreground"
                        title={manageDeniedReason}
                    >
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">{manageDeniedReason}</span>
                    </span>
                )}
            </TableCell>
        </TableRow>
    );
}
