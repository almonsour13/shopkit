"use client";

import { useCategories } from "@/features/catalog/hooks/use-categories";
import ContentContainer from "@/shared/components/content-container";
import { ProductImage } from "@/shared/components/product-image";
import ScrollAreaEdgeFade from "@/shared/components/scroll-area-edge-fade";
import Section from "@/shared/components/section";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";

const SKELETON_COUNT = 4;

export default function Categories() {
    const { data: categories, isPending } = useCategories();

    if (!isPending && (!categories || categories.length === 0)) return null;

    return (
        <Section id="categories" className="flex flex-col gap-6 px-0">
            <div className="px-4">
                <ContentContainer>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Shop by category
                    </h2>
                </ContentContainer>
            </div>
            <ContentContainer>
                <ScrollAreaEdgeFade
                    hideScrollbar={false}
                    className="gap-3 [scrollbar-width:thin] [scrollbar-color:transparent_transparent] hover:[scrollbar-color:var(--border)_transparent]"
                    fadeClassName="from-background"
                >
                    {isPending
                        ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                              <div
                                  key={i}
                                  aria-hidden
                                  className="h-18 w-52 shrink-0 animate-pulse rounded-xl bg-muted first:ml-4 md:first:ml-0"
                              />
                          ))
                        : categories?.map((c) => (
                              <Link
                                  key={c.id}
                                  href={`/products?category=${c.slug}`}
                                  className={cn(
                                      "group flex shrink-0 items-center gap-3 rounded-md border bg-card p-2 pr-5 transition-colors",
                                      "first:ml-4 last:mr-4 md:first:ml-0 md:last:mr-0",
                                      "hover:border-primary/40 hover:bg-muted/60",
                                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                  )}
                              >
                                  <ProductImage
                                      src={c.imageUrl ?? undefined}
                                      className="size-14 shrink-0 rounded"
                                      iconClassName="size-5"
                                  />
                                  <div className="flex flex-col">
                                      <span className="text-nowrap text-base font-semibold leading-tight group-hover:underline">
                                          {c.name}
                                      </span>
                                      {typeof c.productCount === "number" && (
                                          <span className="text-sm tabular-nums text-muted-foreground">
                                              {c.productCount}{" "}
                                              {c.productCount === 1
                                                  ? "product"
                                                  : "products"}
                                          </span>
                                      )}
                                  </div>
                              </Link>
                          ))}
                </ScrollAreaEdgeFade>
            </ContentContainer>
        </Section>
    );
}
