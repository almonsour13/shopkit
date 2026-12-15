"use client";

import { useOrderStore, useOrderSummary } from "@/features/order";
import { ProductImage } from "@/shared/components/product-image";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { formatMoney } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { LOW_STOCK_THRESHOLD } from "@/features/catalog/constants";
import { Product } from "@/shared/types";
import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export type StoreProduct = Product;

export type ProductTileProps = {
    product: StoreProduct;
};

export default function ProductTile({ product }: ProductTileProps) {
    const addToOrder = useOrderStore((s) => s.add);
    const { lines } = useOrderSummary();

    const src = imageSrc(product.images?.[0]);
    const price = Number(product.price);
    const inOrder =
        lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
    const soldOut = product.stocks <= 0;
    const atMax = !soldOut && inOrder >= product.stocks;
    const lowStock = !soldOut && product.stocks <= LOW_STOCK_THRESHOLD;

    const handleAdd = () => {
        addToOrder(product);

        const quantity = inOrder + 1;
        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
            description:
                quantity === 1
                    ? formatMoney(price)
                    : `${quantity} in your order`,
        });
    };

    return (
        <div className="flex h-full flex-col gap-3">
            <Link
                href={`/products/${product.slug ?? product.id}`}
                className="group flex flex-1 flex-col gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <div className="relative overflow-hidden rounded-lg">
                    <ProductImage
                        className={cn(
                            "aspect-3/4 transition-transform duration-300 group-hover:scale-105",
                            soldOut && "opacity-50",
                        )}
                        src={src}
                    />
                    {soldOut && (
                        <span className="absolute left-2 top-2 rounded-md bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">
                            Sold out
                        </span>
                    )}
                    {lowStock && (
                        <span className="absolute left-2 top-2 rounded-md bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground">
                            Only {product.stocks} left
                        </span>
                    )}
                    {inOrder > 0 && (
                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/95 px-2 py-1 text-xs font-medium tabular-nums shadow">
                            <Check className="size-4" aria-hidden />
                            {inOrder} in order
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col gap-1">
                    {product.category && (
                        <span className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            {product.category.name}
                        </span>
                    )}
                    <h2 className="line-clamp-2 text-sm font-medium leading-snug group-hover:underline sm:text-base">
                        {product.name}
                    </h2>
                    <p className="mt-auto pt-1 text-lg font-semibold tabular-nums tracking-tight">
                        <MoneyText value={price} />
                    </p>
                </div>
            </Link>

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
                        <Check className="size-4" aria-hidden />
                        Max in order
                    </>
                ) : (
                    <>
                        <Plus className="size-4" aria-hidden />
                        Add to order
                    </>
                )}
            </Button>
        </div>
    );
}
