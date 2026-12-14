"use client";

import { ProductTile } from "@/features/catalog/components/product-tile";
import { useFeaturedProducts } from "@/features/catalog/hooks/use-featured-products";
import ContentContainer from "@/shared/components/content-container";
import Section from "@/shared/components/section";
import { Button } from "@/shared/components/ui/button";
import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

export const TILE_GRID =
    "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-5";
const SKELETON_COUNT = 5;

export default function FeaturedProducts() {
    const {
        data: featured,
        isPending,
        isError,
        refetch,
    } = useFeaturedProducts(5);

    // nothing to show, so drop the whole section instead of an empty heading
    if (!isPending && !isError && (!featured || featured.length === 0)) {
        return null;
    }

    return (
        <Section id="featured">
            <ContentContainer className="space-y-6">
                <div className="flex items-end justify-between gap-6">
                    <div className="space-y-1">
                        <h2 className="text-2xl font-semibold tracking-tight">
                            Featured products
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Hand-picked gear from our catalog.
                        </p>
                    </div>
                    <Link
                        href="/products"
                        className="group inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        View all
                        <ArrowRight
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                        />
                    </Link>
                </div>

                {isPending ? (
                    <div className={TILE_GRID} aria-busy="true">
                        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                            <div
                                key={i}
                                aria-hidden
                                className="flex flex-col gap-3"
                            >
                                <div className="aspect-square animate-pulse rounded-lg bg-muted" />
                                <div className="space-y-2">
                                    <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                                    <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                                    <div className="h-5 w-1/4 animate-pulse rounded bg-muted" />
                                </div>
                                <div className="h-12 animate-pulse rounded-md bg-muted" />
                            </div>
                        ))}
                        <span className="sr-only">
                            Loading featured products...
                        </span>
                    </div>
                ) : isError ? (
                    <div
                        role="alert"
                        className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-6 py-12 text-center"
                    >
                        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <AlertCircle className="size-5" aria-hidden />
                        </span>
                        <div className="space-y-1">
                            <p className="font-medium">
                                We couldn&apos;t load featured products
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Check your connection and try again.
                            </p>
                        </div>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : (
                    <div className={TILE_GRID}>
                        {featured?.map((product) => (
                            <ProductTile key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </ContentContainer>
        </Section>
    );
}
