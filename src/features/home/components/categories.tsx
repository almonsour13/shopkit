"use client";

import { Section } from "@/features/home/components/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { useCategories } from "@/features/catalog/hooks/use-categories";
import { cn } from "@/shared/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const SKELETON_COUNT = 4;

export default function Categories() {
    const { data: categories, isPending } = useCategories();

    // Nothing to show: render no section at all.
    if (!isPending && (!categories || categories.length === 0)) return null;

    return (
        <Section title="Shop by category">
            <div className="flex flex-wrap gap-4">
                {isPending
                    ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                          <div
                              key={i}
                              aria-hidden
                              className="h-10 animate-pulse rounded-md bg-muted"
                          />
                      ))
                    : categories?.map((c) => (
                          <Link
                              key={c.id}
                              href={`/products?category=${c.slug}`}
                              className={cn(
                                  buttonVariants({
                                      size: "2xl",
                                      variant: "outline",
                                  }),
                              )}
                          >
                              <p className="font-medium">{c.name}</p>
                              <ArrowRight
                                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1"
                                  aria-hidden
                              />
                          </Link>
                      ))}
            </div>
        </Section>
    );
}
