"use client";

import ProductDetailSkeleton from "@/features/catalog/components/product-detail-skeleton";
import ProductPurchasePanel from "@/features/catalog/components/product-purchase-panel";
import ProductSpecs from "@/features/catalog/components/product-specs";
import RelatedProducts from "@/features/catalog/components/related-products";
import { useProductDetails } from "@/features/catalog/hooks/use-product-details";
import { ContentContainer } from "@/shared/components/content-container";
import { PageHeader } from "@/shared/components/page-header";
import { ProductGallery } from "@/shared/components/product-gallery";
import { Section } from "@/shared/components/section";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { Product } from "@/shared/types";
import { AlertCircle, ChevronRight, PackageSearch } from "lucide-react";
import Link from "next/link";

type ProductViewProps = {
    product: Product;
};

function ProductView({ product }: ProductViewProps) {
    const soldOut = product.stocks <= 0;

    return (
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:gap-12">
            <ProductGallery
                images={product.images}
                alt={product.name}
                soldOut={soldOut}
                className="flex-1  min-w-0 md:sticky md:top-24"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-6">
                <PageHeader
                    title={product.name}
                    eyebrow={
                        product.category ? (
                            <Link
                                href={`/products?category=${encodeURIComponent(product.category.slug)}`}
                                className="hover:text-foreground hover:underline"
                            >
                                {product.category.name}
                            </Link>
                        ) : undefined
                    }
                />
                {/* New: on a phone the price and Add to order come right after the
                    title; the long text follows instead of pushing them off screen. */}
                {product.description && (
                    <div className="flex flex-col gap-2 max-md:order-last">
                        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            About this product
                        </h2>
                        <p className="max-w-prose whitespace-pre-line leading-relaxed text-foreground/80">
                            {product.description}
                        </p>
                    </div>
                )}
                <ProductPurchasePanel product={product} />
                <div className="max-md:order-last">
                    <ProductSpecs product={product} />
                </div>
            </div>
        </div>
    );
}

export default function ProductDetailPage() {
    const { data, isPending, isError, isNotFound, refetch } =
        useProductDetails();

    return (
        <Section className="py-0 sm:py-0">
            <ContentContainer className="flex flex-col gap-6 py-4 sm:py-8 pb-16">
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
                                href={`/products?category=${encodeURIComponent(data.category.slug)}`}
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
                    <ProductDetailSkeleton />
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
                            {COMMON_COPY.tryAgain}
                        </Button>
                    </StatusPanel>
                ) : (
                    <>
                        <ProductView key={data.id} product={data} />
                        <RelatedProducts product={data} />
                    </>
                )}
            </ContentContainer>
        </Section>
    );
}
