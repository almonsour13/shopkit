"use client";

import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import {
    STATUS_LABELS,
    STATUS_STYLES,
} from "@/features/admin/product/constants";
import { useHasPermission } from "@/features/auth";
import { MoneyText } from "@/shared/components/money-text";
import { ProductImage } from "@/shared/components/product-image";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { getStockState, STOCK_STATE_STYLES } from "@/shared/lib/stock-state";
import { cn } from "@/shared/lib/utils";
import type { AdminProductListItem } from "@/shared/types";
import { Edit, Ellipsis, Eye, PackagePlus, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type ProductRowProps = {
    product: AdminProductListItem;
};

function StockCell({
    stocks,
    lowStockAt,
}: {
    stocks: number;
    lowStockAt: number;
}) {
    const state = getStockState(stocks, lowStockAt);
    const style = STOCK_STATE_STYLES[state];

    return (
        <div className="flex flex-col gap-0.5">
            <span
                className={cn(
                    "tabular-nums",
                    state === "ok"
                        ? "text-muted-foreground"
                        : cn("font-medium", style.text),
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
    );
}

export default function ProductRow({ product }: ProductRowProps) {
    const [stockOpen, setStockOpen] = useState(false);
    const canManageProducts = useHasPermission("products.manage");
    const canManageStock = useHasPermission("inventory.manage");
    const detailsPath = `/admin/products/${product.slug || product.id}`;
    const editPath = `/admin/products/${product.id}/edit`;

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <ProductImage
                        src={product.images?.[0]?.url}
                        className="size-12 shrink-0 rounded-md"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <Link
                                href={detailsPath}
                                className="truncate font-medium hover:underline"
                            >
                                {product.name}
                            </Link>
                            {product.featured && (
                                <Star
                                    className="size-4 shrink-0 fill-current text-secondary-foreground"
                                    aria-label="Featured"
                                />
                            )}
                        </div>
                        {product.description && (
                            <span className="max-w-xs truncate text-xs text-muted-foreground">
                                {product.description}
                            </span>
                        )}
                    </div>
                </div>
            </TableCell>
            <TableCell className="font-medium">
                {product.category?.name}
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                <MoneyText value={product.price} />
            </TableCell>
            <TableCell className="tabular-nums text-muted-foreground">
                <MoneyText value={product.costPrice} />
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                <MoneyText value={product.revenue} />
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                <MoneyText value={product.profit} />
            </TableCell>
            <TableCell className="font-medium tabular-nums">
                {product.sold.toLocaleString()}
            </TableCell>
            <TableCell>
                <StockCell
                    stocks={product.stocks}
                    lowStockAt={product.lowStockAt}
                />
            </TableCell>
            <TableCell>
                <Badge className={cn(STATUS_STYLES[product.status])}>
                    {STATUS_LABELS[product.status]}
                </Badge>
            </TableCell>
            <TableCell className="text-center">
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Actions for ${product.name}`}
                            />
                        }
                    >
                        <Ellipsis className="size-4" aria-hidden />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem render={<Link href={detailsPath} />}>
                            <Eye className="size-4" aria-hidden />
                            View details
                        </DropdownMenuItem>
                        {canManageStock && (
                            <DropdownMenuItem
                                onClick={() => setStockOpen(true)}
                            >
                                <PackagePlus className="size-4" aria-hidden />
                                Add stock
                            </DropdownMenuItem>
                        )}
                        {canManageProducts && (
                            <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    render={<Link href={editPath} />}
                                >
                                    <Edit className="size-4" aria-hidden />
                                    Edit
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
                {canManageStock && (
                    <AddStockDialog
                        product={product}
                        open={stockOpen}
                        onOpenChange={setStockOpen}
                    />
                )}
            </TableCell>
        </TableRow>
    );
}
