"use client";

import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { useOrderSummary } from "@/features/orders/hooks/use-order-summary";
import type { PublicProduct } from "@/features/catalog/api/dto";
import { formatPrice } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { useOrderStore } from "@/features/orders/store/use-order.store";
import { Check, ImageIcon, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const LOW_STOCK = 5;

export type StoreProduct = PublicProduct;

export function ProductTile({ product }: { product: StoreProduct }) {
    const addToOrder = useOrderStore((s) => s.add);
    const { lines } = useOrderSummary();

    const src = imageSrc(product.images?.[0]);
    const inOrder =
        lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
    const soldOut = product.stocks <= 0;
    const atMax = !soldOut && inOrder >= product.stocks;
    const lowStock = !soldOut && product.stocks <= LOW_STOCK;

    const stock = soldOut
        ? { label: "Out of stock", text: "text-destructive" }
        : lowStock
          ? {
                label: `Only ${product.stocks} left`,
                text: "text-amber-600 dark:text-amber-500",
            }
          : {
                label: "In stock",
                text: "text-emerald-600 dark:text-emerald-500",
            };

    const handleAdd = () => {
        addToOrder(product);

        const quantity = inOrder + 1;
        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
            description:
                quantity === 1
                    ? formatPrice(Number(product.price))
                    : `${quantity} in your order`,
        });
    };

    return (
        <div className="flex flex-col gap-3">
            <Link
                href={`/products/${product.slug ?? product.id}`}
                className="group flex flex-1 flex-col gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
                <Card className="relative aspect-3/4 gap-0 overflow-hidden p-0 ring-0 md:aspect-square">
                    {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={src}
                            alt="" // the link text already names the product
                            loading="lazy"
                            decoding="async"
                            className={cn(
                                "h-full w-full rounded-none object-cover transition-transform duration-300 motion-safe:group-hover:scale-105",
                                soldOut && "opacity-50",
                            )}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted">
                            <ImageIcon
                                className="size-8 text-muted-foreground"
                                aria-hidden
                            />
                        </div>
                    )}
                    {soldOut && (
                        <span className="absolute left-2 top-2 rounded bg-destructive px-2 py-0.5 text-xs font-medium text-white">
                            Sold out
                        </span>
                    )}
                </Card>

                <div className="flex flex-col gap-1">
                    {product.category && (
                        <span className="text-xs tracking-wide text-muted-foreground">
                            {product.category.name}
                        </span>
                    )}
                    <h2 className="line-clamp-2 text-base font-semibold leading-tight group-hover:underline">
                        {product.name}
                    </h2>
                    <div className="flex items-baseline justify-between gap-2">
                        <p className="text-base font-bold">
                            {formatPrice(Number(product.price))}
                        </p>
                        <p className={cn("text-xs font-medium", stock.text)}>
                            {stock.label}
                        </p>
                    </div>
                </div>
            </Link>

            <Button
                type="button"
                className="w-full"
                size="xl"
                disabled={soldOut || atMax}
                onClick={handleAdd}
            >
                {soldOut ? (
                    "Sold out"
                ) : atMax ? (
                    <>
                        Max in Order <Check className="size-5" aria-hidden />
                    </>
                ) : (
                    <>
                        Add to Order <Plus className="size-5" aria-hidden />
                    </>
                )}
            </Button>
        </div>
    );
}
