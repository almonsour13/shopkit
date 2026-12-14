"use client";

import { useOrderSummary } from "@/features/order/hooks/use-order-summary";
import { useOrderStore } from "@/features/order/store/order-store";
import ContentContainer from "@/shared/components/content-container";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import { formatMoney } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Product } from "@/shared/types";
import {
    AlertCircle,
    Check,
    ChevronRight,
    ImageIcon,
    Minus,
    PackageSearch,
    Plus,
    ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useProductDetails } from "../hooks/use-product-details";

const LOW_STOCK = 5;

function ProductSkeleton() {
    return (
        <div className="flex flex-col gap-8 md:flex-row md:gap-12" aria-hidden>
            <div className="min-w-0 flex-1 space-y-3">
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
            <div className="flex min-w-0 flex-1 flex-col gap-5">
                <div className="space-y-2">
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-9 w-3/4 animate-pulse rounded bg-muted" />
                </div>
                <div className="h-10 w-40 animate-pulse rounded bg-muted" />
                <div className="h-24 w-full animate-pulse rounded bg-muted" />
                <div className="h-44 w-full animate-pulse rounded-xl bg-muted" />
            </div>
        </div>
    );
}

function StatusMessage({
    icon: Icon,
    title,
    description,
    children,
}: {
    icon: typeof PackageSearch;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Icon className="size-6" aria-hidden />
            </span>
            <div className="space-y-1">
                <p className="text-lg font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {children}
        </div>
    );
}

function ProductView({ product }: { product: Product }) {
    const addToOrder = useOrderStore((s) => s.add);
    const { lines } = useOrderSummary();

    const [activeImage, setActiveImage] = useState(0);
    const [qty, setQty] = useState(1);

    const price = Number(product.price);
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
              pill: "bg-destructive/10",
          }
        : lowStock
          ? {
                label: `Only ${product.stocks} left`,
                dot: "bg-amber-500",
                text: "text-amber-600 dark:text-amber-500",
                pill: "bg-amber-500/10",
            }
          : {
                label: "In stock",
                dot: "bg-emerald-500",
                text: "text-emerald-600 dark:text-emerald-500",
                pill: "bg-emerald-500/10",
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
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
            {/* gallery */}
            <div className="min-w-0 flex-1 space-y-3 md:sticky md:top-4">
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
                        <span className="absolute left-3 top-3 rounded-md bg-destructive px-2.5 py-1 text-xs font-semibold text-white">
                            Sold out
                        </span>
                    )}
                    {images.length > 1 && (
                        <span className="absolute bottom-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium tabular-nums shadow">
                            {activeImage + 1} / {images.length}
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
                                    "size-16 shrink-0 overflow-hidden rounded-md border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    i === activeImage
                                        ? "border-primary"
                                        : "border-transparent opacity-60 hover:opacity-100",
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
            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <div className="space-y-2">
                    {product.category && (
                        <Link
                            href={`/products?category=${product.category.slug}`}
                            className="text-xs font-medium uppercase tracking-wide text-muted-foreground hover:text-foreground hover:underline"
                        >
                            {product.category.name}
                        </Link>
                    )}
                    <h1 className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
                        {product.name}
                    </h1>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className="text-4xl font-semibold tabular-nums tracking-tight">
                        {formatMoney(price)}
                    </p>
                    <span
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                            stock.text,
                            stock.pill,
                        )}
                    >
                        <span
                            className={cn("size-1.5 rounded-full", stock.dot)}
                            aria-hidden
                        />
                        {stock.label}
                    </span>
                </div>

                {product.description && (
                    <div className="space-y-2">
                        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            About this product
                        </h2>
                        <p className="max-w-prose whitespace-pre-line leading-relaxed text-foreground/80">
                            {product.description}
                        </p>
                    </div>
                )}

                {/* purchase panel */}
                <div className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4 sm:p-5">
                    {!soldOut && !maxedOut && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium">Quantity</p>
                                <p className="text-xs text-muted-foreground">
                                    {inOrder > 0
                                        ? `${inOrder} already in your order`
                                        : `${remaining} available`}
                                </p>
                            </div>
                            <ButtonGroup>
                                <Button
                                    size="icon-xl"
                                    variant="outline"
                                    aria-label="Decrease quantity"
                                    disabled={safeQty <= 1}
                                    onClick={() => setQty(safeQty - 1)}
                                >
                                    <Minus size={16} aria-hidden />
                                </Button>
                                <ButtonGroupText
                                    className="min-w-12 justify-center px-4 text-base font-semibold tabular-nums"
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
                                    <Plus size={16} aria-hidden />
                                </Button>
                            </ButtonGroup>
                        </div>
                    )}

                    {maxedOut && (
                        <p className="text-sm text-muted-foreground">
                            You already have all {product.stocks} available in
                            your order.
                        </p>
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
                                <Check className="size-4" aria-hidden />
                                Maximum in your order
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="size-4" aria-hidden />
                                Add to order · {formatMoney(price * safeQty)}
                            </>
                        )}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                        No online payment. Confirm payment and delivery with us
                        on Messenger.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function ProductDetailPage() {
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
                    <StatusMessage
                        icon={PackageSearch}
                        title="Product not found"
                        description="It may have been removed or is no longer available."
                    >
                        <Link
                            href="/products"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Browse products
                        </Link>
                    </StatusMessage>
                ) : isError || !data ? (
                    <StatusMessage
                        icon={AlertCircle}
                        title="We couldn't load this product"
                        description="Check your connection and try again."
                    >
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </StatusMessage>
                ) : (
                    <ProductView key={data.id} product={data} />
                )}
            </ContentContainer>
        </div>
    );
}
