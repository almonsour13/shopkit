"use client";

import ContentContainer from "@/shared/components/content-container";
import { ProductTile } from "@/features/catalog/components/product-tile";
import Categories from "@/features/storefront/components/sections/categories";
import ContactCta from "@/features/storefront/components/sections/contact-cta";
import Hero from "@/features/storefront/components/sections/hero";
import HowToOrder from "@/features/storefront/components/sections/how-to-order";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { useFeaturedProducts } from "@/features/catalog/hooks/use-products";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, MessageCircle, Search, ShoppingCart } from "lucide-react";
import Link from "next/link";

const STEPS = [
    {
        icon: Search,
        title: "Browse",
        text: "Find the gear you need in our catalog.",
    },
    {
        icon: ShoppingCart,
        title: "Build your order",
        text: "Add items to your order. No account needed.",
    },
    {
        icon: MessageCircle,
        title: "Message us",
        text: "Send your order on Messenger and we'll confirm payment and delivery.",
    },
];

const TILE_GRID = "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4";

export default function HomePage() {
    const {
        data: arrivals,
        isPending: arrivalsPending,
        isError: arrivalsError,
        refetch: refetchArrivals,
    } = useFeaturedProducts(8);

    return (
        <div className="flex flex-col">
            <Hero />
            <Categories />

            {/* new arrivals */}
            {(arrivalsPending ||
                arrivalsError ||
                (arrivals && arrivals.length > 0)) && (
                <section className="px-4 pb-12">
                    <ContentContainer className="space-y-6">
                        <div className="flex items-center justify-between gap-4">
                            <h2 className="text-2xl font-bold tracking-tight">
                                New arrivals
                            </h2>
                            <Link
                                href="/products"
                                className={cn(
                                    buttonVariants({ variant: "link" }),
                                    "gap-1 px-0",
                                )}
                            >
                                View all
                                <ArrowRight className="size-4" aria-hidden />
                            </Link>
                        </div>

                        {arrivalsPending ? (
                            <div className={TILE_GRID} aria-hidden>
                                {Array.from({ length: 4 }, (_, i) => (
                                    <div
                                        key={i}
                                        className="flex flex-col gap-3"
                                    >
                                        <div className="aspect-square animate-pulse rounded-xl bg-muted" />
                                        <div className="space-y-2">
                                            <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                                            <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                                            <div className="h-5 w-1/4 animate-pulse rounded bg-muted" />
                                        </div>
                                        <div className="h-12 animate-pulse rounded-md bg-muted" />
                                    </div>
                                ))}
                            </div>
                        ) : arrivalsError ? (
                            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center">
                                <p className="font-medium">
                                    We couldn&apos;t load new arrivals
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() => refetchArrivals()}
                                >
                                    Try again
                                </Button>
                            </div>
                        ) : (
                            <div className={TILE_GRID}>
                                {arrivals?.map((product) => (
                                    <ProductTile
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        )}
                    </ContentContainer>
                </section>
            )}
            <HowToOrder />
            <ContactCta />
        </div>
    );
}
