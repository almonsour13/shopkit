"use client";

import ProductTile from "@/features/catalog/components/product-tile";
import ProductTileSkeleton from "@/features/catalog/components/product-tile-skeleton";
import { useRelatedProducts } from "@/features/catalog/hooks/use-related-products";
import { ProductGrid } from "@/shared/components/product-grid";
import { SectionHeading } from "@/shared/components/section-heading";
import type { Product } from "@/shared/types";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4";

// New: "More in <category>" under the product details, so a customer who
// isn't sold on this item has somewhere to go next. Hidden when the product has
// no category, the request fails or there is nothing else in stock.
export default function RelatedProducts({ product }: { product: Product }) {
    const { data, isPending, isError } = useRelatedProducts(product);
    const category = product.category;

    if (!category || (!isPending && !isError && (data?.length ?? 0) === 0)) {
        return null;
    }

    if (isError) {
        // Keep category discovery available when recommendations fail to load.
        return (
            <section
                aria-label={`More in ${category.name}`}
                className="flex flex-wrap items-center justify-between gap-4 border-t pt-8"
            >
                <p role="status" className="text-sm text-muted-foreground">
                    Related products couldn&apos;t be loaded.
                </p>
                <Link
                    href={`/products?category=${encodeURIComponent(category.slug)}`}
                    className="rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    Browse {category.name}
                </Link>
            </section>
        );
    }

    return (
        <section
            aria-label={`More in ${category.name}`}
            className="flex flex-col gap-6 border-t pt-8"
        >
            <SectionHeading
                title={`More in ${category.name}`}
                action={
                    <Link
                        href={`/products?category=${encodeURIComponent(category.slug)}`}
                        className="group inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        View all
                        <ArrowRight
                            className="size-4 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                        />
                    </Link>
                }
                titleClassName="text-xl"
            />
            {isPending ? (
                <ProductGrid className={GRID} ariaBusy>
                    {Array.from({ length: 5 }, (_, i) => (
                        <ProductTileSkeleton
                            key={i}
                            className={i === 4 ? "hidden md:flex" : undefined}
                        />
                    ))}
                </ProductGrid>
            ) : (
                <ProductGrid className={GRID}>
                    {data?.map((item, i) => (
                        <ProductTile
                            key={item.id}
                            product={item}
                            className={i === 4 ? "hidden md:flex" : undefined}
                        />
                    ))}
                </ProductGrid>
            )}
        </section>
    );
}
