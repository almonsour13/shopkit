"use client";

import {
    LOW_STOCK_THRESHOLD,
    TILE_IMAGE_SIZES,
} from "@/features/catalog/constants";
import { useOrderStore, useProductInOrder } from "@/features/order";
import { MoneyText } from "@/shared/components/money-text";
import { ProductImage } from "@/shared/components/product-image";
import { Badge } from "@/shared/components/ui/badge";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { formatMoney } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { lineAmount } from "@/shared/lib/money";
import { cn } from "@/shared/lib/utils";
import type { Product } from "@/shared/types";
import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export type StoreProduct = Product;

export type ProductTileProps = {
    product: StoreProduct;
    className?: string;
};

type ProductCardContentProps = {
    product: Product;
    quantity: number;
    className?: string;
};

function ProductCardContent({
    product,
    quantity,
    className,
}: ProductCardContentProps) {
    const src = imageSrc(product.images?.[0]);
    const soldOut = product.stocks <= 0;
    const lowStock = !soldOut && product.stocks <= LOW_STOCK_THRESHOLD;

    return (
        <>
            <div
                className={cn("relative overflow-hidden rounded-lg", className)}
            >
                <ProductImage
                    className={cn(
                        "aspect-3/4 transition-transform duration-300 group-hover:scale-105",
                        soldOut && "opacity-50",
                    )}
                    src={src}
                    sizes={TILE_IMAGE_SIZES}
                />
                {soldOut && (
                    <Badge
                        variant="destructive"
                        className="absolute left-2 top-2"
                    >
                        Sold out
                    </Badge>
                )}
                {lowStock && (
                    <Badge
                        variant="secondary"
                        className="absolute left-2 top-2"
                    >
                        Only {product.stocks} left
                    </Badge>
                )}
                {quantity > 0 && (
                    <Badge className="absolute right-2 top-2 inline-flex items-center gap-1">
                        <Check className="size-4" aria-hidden />
                        {quantity} in order
                    </Badge>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1 text-left">
                {product.category && (
                    <span className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        {product.category.name}
                    </span>
                )}
                <span className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">
                    {product.name}
                </span>
                <span className="mt-auto pt-1 text-lg font-semibold tabular-nums tracking-tight">
                    {(product.variantCount ?? 1) > 1 && (
                        <span className="mr-1 text-xs font-normal text-muted-foreground">
                            From
                        </span>
                    )}
                    <MoneyText value={Number(product.price)} />
                </span>
            </div>
        </>
    );
}

export default function ProductTile({ product, className }: ProductTileProps) {
    const addToOrder = useOrderStore((state) => state.add);
    // only this product's quantity, so other lines changing don't re-render the tile
    const inOrder = useProductInOrder(product.id);
    const soldOut = product.stocks <= 0;
    const atMax = !soldOut && inOrder >= product.stocks;
    const hasOptions = (product.variantCount ?? 1) > 1;
    const productHref = `/products/${product.slug ?? product.id}`;

    const handleAdd = () => {
        addToOrder(product);
        const quantity = inOrder + 1;
        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
            description: `${quantity} ${quantity === 1 ? "item" : "items"} in your order · ${formatMoney(lineAmount(product.price, quantity))}`,
        });
    };

    return (
        <div className={cn("flex h-full flex-col gap-3", className)}>
            <Link
                href={productHref}
                className="group flex flex-1 flex-col gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <ProductCardContent product={product} quantity={inOrder} />
            </Link>
            {hasOptions ? (
                <Link
                    href={productHref}
                    className={cn(
                        buttonVariants({ size: "xl" }),
                        "w-full",
                        soldOut && "pointer-events-none opacity-50",
                    )}
                    aria-label={
                        soldOut
                            ? `${product.name} is sold out`
                            : `Choose options for ${product.name}`
                    }
                    aria-disabled={soldOut}
                >
                    {soldOut ? "Sold out" : "Choose options"}
                </Link>
            ) : (
                <Button
                type="button"
                className="w-full"
                size="xl"
                variant={atMax ? "outline" : "default"}
                disabled={soldOut || atMax}
                onClick={handleAdd}
                aria-label={
                    soldOut
                        ? `${product.name} is sold out`
                        : atMax
                          ? `Maximum of ${product.name} already in your order`
                          : `Add ${product.name} to your order`
                }
            >
                {soldOut ? (
                    "Sold out"
                ) : atMax ? (
                    <>
                        <Check aria-hidden />
                        Maximum in your order
                    </>
                ) : (
                    <>
                        <Plus aria-hidden />
                        Add to order
                    </>
                )}
                </Button>
            )}
        </div>
    );
}

export type ProductPickerTileProps = {
    product: Product;
    quantity: number;
    onSelect: (product: Product) => void;
};

export function ProductPickerTile({
    product,
    quantity,
    onSelect,
}: ProductPickerTileProps) {
    const atMax = quantity >= Math.min(product.stocks, 99);

    return (
        <button
            type="button"
            className="group flex h-full flex-col gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => onSelect(product)}
            disabled={atMax}
            aria-label={
                atMax
                    ? `Maximum quantity for ${product.name} is already in the order`
                    : `Add ${product.name} to the order`
            }
        >
            <ProductCardContent product={product} quantity={quantity} />
            <span
                className={cn(
                    "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md px-4 text-sm font-medium",
                    atMax
                        ? "border border-input text-muted-foreground"
                        : "bg-primary text-primary-foreground",
                )}
            >
                {atMax ? <Check aria-hidden /> : <Plus aria-hidden />}
                {atMax ? "Maximum in your order" : "Add to order"}
            </span>
        </button>
    );
}
