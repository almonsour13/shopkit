"use client";

import {
    ProductTile,
    ProductTileSkeleton,
    useFeaturedProducts,
} from "@/features/catalog";
import { ContentContainer } from "@/shared/components/content-container";
import { StatusPanel } from "@/shared/components/status-panel";
import { ProductGrid } from "@/shared/components/product-grid";
import { Section } from "@/shared/components/section";
import { SectionHeading } from "@/shared/components/section-heading";
import { TILE_GRID } from "@/features/home/constants";
import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";
import { ArrowRight, TriangleAlert } from "lucide-react";
import Link from "next/link";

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
            <ContentContainer className="flex flex-col gap-6">
                <SectionHeading
                    title="Featured products"
                    description="Hand-picked products from our catalog."
                    action={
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
                    }
                />

                {isPending ? (
                    <ProductGrid className={TILE_GRID} ariaBusy>
                        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                            <ProductTileSkeleton key={i} />
                        ))}
                        <span className="sr-only">
                            Loading featured products...
                        </span>
                    </ProductGrid>
                ) : isError ? (
                    <StatusPanel
                        icon={TriangleAlert}
                        tone="destructive"
                        title="We couldn't load featured products"
                        description="Check your connection and try again."
                        className="py-12"
                    >
                        <Button variant="outline" onClick={() => refetch()}>
                            {COMMON_COPY.tryAgain}
                        </Button>
                    </StatusPanel>
                ) : (
                    <ProductGrid className={TILE_GRID}>
                        {featured?.map((product) => (
                            <ProductTile key={product.id} product={product} />
                        ))}
                    </ProductGrid>
                )}
            </ContentContainer>
        </Section>
    );
}
