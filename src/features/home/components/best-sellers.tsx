"use client";

import { ProductTile, useBestSellers } from "@/features/catalog";
import { ContentContainer } from "@/shared/components/content-container";
import { ProductGrid } from "@/shared/components/product-grid";
import { Section } from "@/shared/components/section";
import { TILE_GRID } from "@/features/home/constants";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, Flame } from "lucide-react";
import Link from "next/link";

const LIMIT = 5;

export default function BestSellers() {
    const { data, isPending, isError } = useBestSellers(LIMIT);

    // no sales yet, or the request failed: drop the section quietly
    if (!isPending && (isError || !data || data.length === 0)) return null;

    return (
        <Section id="best-sellers">
            <ContentContainer className="space-y-6">
                <div className="flex items-end justify-between gap-6">
                    <div className="space-y-1">
                        <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
                            <Flame
                                className="size-6 text-amber-500"
                                aria-hidden
                            />
                            Best sellers
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            What our customers ordered most in the last 3
                            months.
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
                    <ProductGrid className={TILE_GRID} ariaBusy>
                        {Array.from({ length: LIMIT }, (_, i) => (
                            <div
                                key={i}
                                aria-hidden
                                className={cn(
                                    "flex flex-col gap-3",
                                    i === 4 && "hidden md:flex",
                                )}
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
                        <span className="sr-only">Loading best sellers...</span>
                    </ProductGrid>
                ) : (
                    <ol className={TILE_GRID}>
                        {data.map((product, i) => (
                            <li
                                key={product.id}
                                className={cn(
                                    "relative flex flex-col",
                                    // 5 tiles leave an orphan in 2 columns
                                    i === 4 && "hidden md:flex",
                                )}
                            >
                                <span
                                    className={cn(
                                        "absolute hidden -left-1 -top-2 z-10 flexa size-8 items-center justify-center rounded-full border-2 border-background text-sm font-bold tabular-nums shadow",
                                        i === 0
                                            ? "bg-amber-500 text-white"
                                            : "bg-foreground text-background",
                                    )}
                                >
                                    <span className="sr-only">Rank </span>
                                    {i + 1}
                                </span>
                                <ProductTile product={product} />
                                <p className="mt-2 text-center text-xs tabular-nums text-muted-foreground">
                                    {product.unitsSold}{" "}
                                    {product.unitsSold === 1 ? "unit" : "units"}{" "}
                                    sold
                                </p>
                            </li>
                        ))}
                    </ol>
                )}
            </ContentContainer>
        </Section>
    );
}
