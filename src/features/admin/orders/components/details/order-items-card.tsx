// order-items-card.tsx
"use client";

import { useHasPermission } from "@/features/auth";
import { ProductImage } from "@/shared/components/product-image";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { MoneyText } from "@/shared/components/money-text";
import { TriangleAlert } from "lucide-react";
import Link from "next/link";

type Item = {
    id: string;
    productName: string;
    variantLabel?: string | null;
    productSku: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    product: {
        slug: string;
        stocks: number;
        imageUrl: string | null;
    } | null;
};

type ItemRowProps = {
    item: Item;
    showStock: boolean;
};

function ItemRow({ item, showStock }: ItemRowProps) {
    const canViewProducts = useHasPermission("products.view");
    const short =
        showStock && item.product && item.product.stocks < item.quantity;

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <ProductImage
                        src={item.product?.imageUrl ?? undefined}
                        className="size-12 shrink-0 rounded-md"
                    />
                    <div className="flex min-w-0 flex-col gap-1">
                        {item.product && canViewProducts ? (
                            <Link
                                href={`/admin/products/${item.product.slug}`}
                                className="truncate font-medium hover:underline"
                            >
                                {item.productName}
                            </Link>
                        ) : (
                            <span className="truncate font-medium">
                                {item.productName}
                            </span>
                        )}
                        {item.variantLabel &&
                            item.variantLabel !== "Default" && (
                                <span className="truncate text-xs font-medium text-muted-foreground">
                                    {item.variantLabel}
                                </span>
                            )}
                        <span className="truncate text-xs text-muted-foreground">
                            <span className="font-mono">{item.productSku}</span>
                            {!item.product && " · Product removed"}
                        </span>
                        {short && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                                <TriangleAlert className="size-3" aria-hidden />
                                Only {item.product?.stocks} in stock
                            </span>
                        )}
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-right tabular-nums text-muted-foreground">
                <MoneyText value={item.unitPrice} />
            </TableCell>
            <TableCell className="text-right tabular-nums">
                × {item.quantity}
            </TableCell>
            <TableCell className="text-right text-base font-semibold tabular-nums">
                <MoneyText value={item.lineTotal} />
            </TableCell>
        </TableRow>
    );
}

export default function OrderItemsCard({
    items,
    showStock,
}: {
    items: Item[];
    showStock: boolean;
}) {
    // Reset Card gap and padding for a flush edge-to-edge table.
    return (
        <Card className="min-w-0 flex-2 gap-0 overflow-hidden p-0">
            <CardHeader className="border-b px-4 py-3">
                <CardTitle className="flex items-baseline gap-2">
                    Items
                    <span className="text-sm font-normal tabular-nums text-muted-foreground">
                        {items.length}
                    </span>
                </CardTitle>
            </CardHeader>
            {/* Reset CardContent padding to keep the table flush to the card. */}
            <CardContent className="overflow-x-auto p-0">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <ItemRow
                                key={item.id}
                                item={item}
                                showStock={showStock}
                            />
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
