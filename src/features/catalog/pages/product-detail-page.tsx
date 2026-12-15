"use client";

import ProductPurchasePanel from "@/features/catalog/components/product-purchase-panel";
import ProductGallery from "@/features/catalog/components/product-gallery";
import { useProductDetails } from "@/features/catalog/hooks/use-product-details";
import { ContentContainer } from "@/shared/components/content-container";
import { PageHeader } from "@/shared/components/page-header";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Product } from "@/shared/types";
import { AlertCircle, ChevronRight, PackageSearch } from "lucide-react";
import Link from "next/link";

function ProductSkeleton() {
    return (
        <div className="flex flex-col gap-8 md:flex-row md:gap-12" aria-hidden>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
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
                <div className="flex flex-col gap-2">
                    <div className="h-4 w-24 animate-pulse rounded-md bg-muted" />
                    <div className="h-8 w-3/4 animate-pulse rounded-md bg-muted" />
                </div>
                <div className="h-10 w-40 animate-pulse rounded-md bg-muted" />
                <div className="h-24 w-full animate-pulse rounded-md bg-muted" />
                <div className="h-40 w-full animate-pulse rounded-xl bg-muted" />
            </div>
        </div>
    );
}

type ProductViewProps = {
    product: Product;
};

function ProductView({ product }: ProductViewProps) {
    const soldOut = product.stocks <= 0;

    return (
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
            <ProductGallery product={product} soldOut={soldOut} />
            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <PageHeader
                    title={product.name}
                    eyebrow={
                        product.category ? (
                            <Link
                                href={`/products?category=${product.category.slug}`}
                                className="hover:text-foreground hover:underline"
                            >
                                {product.category.name}
                            </Link>
                        ) : undefined
                    }
                />
                {product.description && (
                    <div className="flex flex-col gap-2">
                        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            About this product
                        </h2>
                        <p className="max-w-prose whitespace-pre-line leading-relaxed text-foreground/80">
                            {product.description}
                        </p>
                    </div>
                )}
                <ProductPurchasePanel product={product} />
            </div>
        </div>
    );
}

export default function ProductDetailPage() {
    const { data, isPending, isError, isNotFound, refetch } =
        useProductDetails();

    return (
        <ContentContainer className="flex flex-col gap-6 py-8 pb-16">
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
                    <StatusPanel
                        icon={PackageSearch}
                        variant="plain"
                        title="Product not found"
                        description="It may have been removed or is no longer available."
                    >
                        <Link
                            href="/products"
                            className={buttonVariants({ variant: "outline" })}
                        >
                            Browse products
                        </Link>
                    </StatusPanel>
                ) : isError || !data ? (
                    <StatusPanel
                        icon={AlertCircle}
                        tone="destructive"
                        variant="plain"
                        title="We couldn't load this product"
                        description="Check your connection and try again."
                    >
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </StatusPanel>
                ) : (
                    <ProductView key={data.id} product={data} />
                )}
            </ContentContainer>
    );
}
