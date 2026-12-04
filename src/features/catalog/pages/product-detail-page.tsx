"use client";

import ContentContainer from "@/shared/components/content-container";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import { useOrderSummary } from "@/features/orders/hooks/use-order-summary";
import { useProductDetails } from "@/features/catalog/hooks/use-products";
import type { PublicProduct } from "@/features/catalog/api/dto";
import { formatPrice } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { useOrderStore } from "@/features/orders/store/use-order.store";
import {
    Check,
    ChevronRight,
    ImageIcon,
    Minus,
    Plus,
    ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

const LOW_STOCK = 5;

function ProductSkeleton() {
    return (
        <div className="flex flex-col gap-8 md:flex-row" aria-hidden>
            <div className="min-w-0 flex-1 space-y-4">
                <div className="aspect-square animate-pulse rounded-xl bg-muted" />
                <div className="flex gap-2">
                    {Array.from({ length: 4 }, (_, i) => (
                        <div
                            key={i}
                            className="size-16 animate-pulse rounded-md bg-muted"
                        />
                    ))}
                </div>
            </div>
            <div className="flex min-w-0 flex-2 flex-col gap-5">
                <div className="space-y-2">
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
                </div>
                <div className="h-7 w-32 animate-pulse rounded bg-muted" />
                <div className="h-24 w-full animate-pulse rounded bg-muted" />
                <div className="h-12 w-full animate-pulse rounded bg-muted" />
            </div>
        </div>
    );
}

function ProductView({ product }: { product: PublicProduct }) {
    const addToOrder = useOrderStore((s) => s.add);
    const { lines } = useOrderSummary();

    const [activeImage, setActiveImage] = useState(0);
    const [qty, setQty] = useState(1);

    const images = (product.images ?? [])
        .map((img) => imageSrc(img))
        .filter((src): src is string => Boolean(src));
    const mainImage = images[activeImage] ?? images[0] ?? null;

    const inOrder =
        lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
    const soldOut = product.stocks <= 0;
    const remaining = Math.max(0, product.stocks - inOrder);
    const maxedOut = !soldOut && remaining === 0;
    const lowStock = !soldOut && product.stocks <= LOW_STOCK;
    const safeQty = Math.min(Math.max(1, qty), Math.max(1, remaining));

    const stock = soldOut
        ? {
              label: "Out of stock",
              dot: "bg-destructive",
              text: "text-destructive",
          }
        : lowStock
          ? {
                label: `Only ${product.stocks} left`,
                dot: "bg-amber-500",
                text: "text-amber-600 dark:text-amber-500",
            }
          : {
                label: `In stock · ${product.stocks} available`,
                dot: "bg-emerald-500",
                text: "text-emerald-600 dark:text-emerald-500",
            };

    const handleAdd = () => {
        addToOrder(product, safeQty);

        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
            description: `${inOrder + safeQty} in your order`,
        });
        setQty(1);
    };

    return (
        <div className="flex flex-col gap-8 md:flex-row">
            {/* gallery */}
            <div className="min-w-0 flex-1 space-y-4">
                <Card className="relative aspect-square gap-0 overflow-hidden p-0 ring-0">
                    {mainImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={mainImage}
                            alt={product.name}
                            className={cn(
                                "h-full w-full rounded-none object-cover",
                                soldOut && "opacity-50",
                            )}
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-muted">
                            <ImageIcon
                                className="size-12 text-muted-foreground"
                                aria-hidden
                            />
                        </div>
                    )}
                    {soldOut && (
                        <span className="absolute left-3 top-3 rounded bg-destructive px-2 py-1 text-xs font-medium text-white">
                            Sold out
                        </span>
                    )}
                </Card>

                {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                        {images.map((src, i) => (
                            <button
                                key={`${src}-${i}`}
                                type="button"
                                onClick={() => setActiveImage(i)}
                                aria-label={`Show image ${i + 1}`}
                                aria-pressed={i === activeImage}
                                className={cn(
                                    "size-16 shrink-0 overflow-hidden rounded-md border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    i === activeImage
                                        ? "border-primary"
                                        : "border-transparent opacity-70 hover:opacity-100",
                                )}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={src}
                                    alt=""
                                    className="h-full w-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* details */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
                <div className="space-y-2">
                    {product.category && (
                        <Link
                            href={`/products?category=${product.category.slug}`}
                            className="text-xs uppercase tracking-wide text-muted-foreground hover:underline"
                        >
                            {product.category.name}
                        </Link>
                    )}
                    <h1 className="text-3xl font-bold tracking-tight">
                        {product.name}
                    </h1>
                </div>

                <div className="space-y-2">
                    <p className="text-3xl font-semibold">
                        {formatPrice(Number(product.price))}
                    </p>
                    <p
                        className={cn(
                            "flex items-center gap-1.5 text-sm font-medium",
                            stock.text,
                        )}
                    >
                        <span
                            className={cn("size-2 rounded-full", stock.dot)}
                            aria-hidden
                        />
                        {stock.label}
                    </p>
                </div>

                {product.description && (
                    <p className="whitespace-pre-line text-muted-foreground">
                        {product.description}
                    </p>
                )}

                <div className="flex flex-col gap-4 border-t pt-5">
                    {!soldOut && !maxedOut && (
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-sm font-medium">
                                Quantity
                            </span>
                            <ButtonGroup>
                                <Button
                                    size="icon-xl"
                                    variant="outline"
                                    aria-label="Decrease quantity"
                                    disabled={safeQty <= 1}
                                    onClick={() => setQty(safeQty - 1)}
                                >
                                    <Minus size={16} />
                                </Button>
                                <ButtonGroupText
                                    className="px-4"
                                    aria-live="polite"
                                >
                                    {safeQty}
                                </ButtonGroupText>
                                <Button
                                    size="icon-xl"
                                    variant="outline"
                                    aria-label="Increase quantity"
                                    disabled={safeQty >= remaining}
                                    onClick={() => setQty(safeQty + 1)}
                                >
                                    <Plus size={16} />
                                </Button>
                            </ButtonGroup>
                            {inOrder > 0 && (
                                <span className="text-xs text-muted-foreground">
                                    {inOrder} already in your order
                                </span>
                            )}
                        </div>
                    )}

                    <Button
                        type="button"
                        size="2xl"
                        className="w-full"
                        disabled={soldOut || maxedOut}
                        onClick={handleAdd}
                    >
                        {soldOut ? (
                            "Sold out"
                        ) : maxedOut ? (
                            <>
                                Max in Order{" "}
                                <Check className="size-4" aria-hidden />
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="size-4" aria-hidden />
                                Add to Order ·{" "}
                                {formatPrice(Number(product.price) * safeQty)}
                            </>
                        )}
                    </Button>

                    <p className="text-xs text-muted-foreground">
                        No online payment. Confirm payment and delivery with us
                        on Messenger.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function Page() {
    const { data, isPending, isError, isNotFound, refetch } =
        useProductDetails();

    return (
        <div className="px-4">
            <ContentContainer className="space-y-6 py-8 pb-16">
                <nav
                    aria-label="Breadcrumb"
                    className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
                >
                    <Link
                        href="/products"
                        className="hover:text-foreground hover:underline"
                    >
                        Products
                    </Link>
                    {data?.category && (
                        <>
                            <ChevronRight className="size-4" aria-hidden />
                            <Link
                                href={`/products?category=${data.category.slug}`}
                                className="hover:text-foreground hover:underline"
                            >
                                {data.category.name}
                            </Link>
                        </>
                    )}
                    {data && (
                        <>
                            <ChevronRight className="size-4" aria-hidden />
                            <span
                                aria-current="page"
                                className="line-clamp-1 text-foreground"
                            >
                                {data.name}
                            </span>
                        </>
                    )}
                </nav>

                {isPending ? (
                    <ProductSkeleton />
                ) : isNotFound ? (
                    <div className="flex flex-col items-center gap-3 py-16 text-center">
                        <p className="text-lg font-medium">Product not found</p>
                        <p className="text-sm text-muted-foreground">
                            It may have been removed or is no longer available.
                        </p>
                        <Link
                            href="/products"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Browse products
                        </Link>
                    </div>
                ) : isError || !data ? (
                    <div className="flex flex-col items-center gap-3 py-16 text-center">
                        <p className="text-lg font-medium">
                            We couldn&apos;t load this product
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Check your connection and try again.
                        </p>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : (
                    <ProductView key={data.id} product={data} />
                )}
            </ContentContainer>
        </div>
    );
}
