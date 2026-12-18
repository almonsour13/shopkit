"use client";

import { maxLineQuantity } from "@/features/admin/orders/lib/pos-cart";
import { MoneyText } from "@/shared/components/money-text";
import { ProductImage } from "@/shared/components/product-image";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import type { Product } from "@/shared/types";
import { Check, Plus } from "lucide-react";

type PosProductTileProps = {
    product: Product;
    /** How many of this product are already in the order. */
    quantity: number;
    onSelect: (product: Product) => void;
};

// New: a compact tile for the counter. The storefront tile is tall (3:4 photo
// plus a full-width button); this one shows more products per screen and keeps
// price, stock and "already in order" visible at a glance.
export default function PosProductTile({
    product,
    quantity,
    onSelect,
}: PosProductTileProps) {
    const atMax = quantity >= maxLineQuantity(product);
    const lowStock = product.stocks <= product.lowStockAt;

    return (
        <button
            type="button"
            onClick={() => onSelect(product)}
            disabled={atMax}
            aria-label={
                atMax
                    ? `All available ${product.name} are already in the order`
                    : `Add ${product.name} to the order`
            }
            className={cn(
                "group flex h-full flex-col overflow-hidden rounded-lg border bg-card text-left transition-colors",
                "hover:border-ring/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                "disabled:cursor-not-allowed disabled:opacity-70",
                quantity > 0 && "border-primary/50 bg-primary/5",
            )}
        >
            <div className="relative">
                <ProductImage
                    className="aspect-square transition-transform duration-300 group-enabled:group-hover:scale-105"
                    src={imageSrc(product.images?.[0])}
                />
                {lowStock && (
                    <span className="absolute left-2 top-2 rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                        {product.stocks} left
                    </span>
                )}
                {quantity > 0 && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/95 px-2 py-0.5 text-xs font-medium tabular-nums shadow">
                        <Check className="size-3.5" aria-hidden />
                        {quantity} in order
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-3">
                <span className="line-clamp-2 text-sm font-medium leading-snug">
                    {product.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                    {product.sku}
                </span>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <span className="font-semibold tabular-nums">
                        <MoneyText value={Number(product.price)} />
                    </span>
                    <span
                        className={cn(
                            "flex size-7 items-center justify-center rounded-full",
                            atMax
                                ? "bg-muted text-muted-foreground"
                                : "bg-primary text-primary-foreground",
                        )}
                        aria-hidden
                    >
                        {atMax ? (
                            <Check className="size-4" />
                        ) : (
                            <Plus className="size-4" />
                        )}
                    </span>
                </div>
            </div>
        </button>
    );
}
