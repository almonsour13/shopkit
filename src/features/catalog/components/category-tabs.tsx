"use client";

import { useCategories } from "@/features/catalog/hooks/use-categories";
import { ScrollAreaEdgeFade } from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";

const SKELETON_WIDTHS = ["w-16", "w-24", "w-20", "w-28", "w-24"];

export type CategoryTabItem = {
    id: string;
    slug: string;
    name: string;
    productCount?: number;
};

type CategoryTabsViewProps = {
    categories: CategoryTabItem[] | undefined;
    isPending: boolean;
    value: string;
    onChange: (slug: string) => void;
    /** Extra filters shown after the categories, such as products without one. */
    extraOptions?: { value: string; label: string }[];
};

export function CategoryTabsView({
    categories,
    isPending,
    value,
    onChange,
    extraOptions = [],
}: CategoryTabsViewProps) {
    const hasCategories = Boolean(categories && categories.length > 0);

    return (
        <ScrollAreaEdgeFade
            contentClassName="gap-2"
            fadeClassName="from-background"
        >
            {isPending ? (
                SKELETON_WIDTHS.map((width, i) => (
                    <Skeleton
                        key={i}
                        className={cn(
                            buttonVariants({
                                size: "sm",
                            }),
                            "bg-card shrink-0",
                            width,
                        )}
                    />
                ))
            ) : hasCategories ? (
                <>
                    <Button
                        type="button"
                        className="shrink-0"
                        size="sm"
                        variant={value ? "outline" : "default"}
                        aria-pressed={!value}
                        onClick={() => onChange("")}
                    >
                        All
                    </Button>
                    {categories?.map((c) => {
                        const active = value === c.slug;
                        return (
                            <Button
                                key={c.id}
                                type="button"
                                className="shrink-0"
                                size="sm"
                                variant={active ? "default" : "outline"}
                                aria-pressed={active}
                                onClick={() => onChange(active ? "" : c.slug)}
                            >
                                {c.name}
                                {typeof c.productCount === "number" && (
                                    <span className="tabular-nums opacity-70">
                                        ({c.productCount})
                                    </span>
                                )}
                            </Button>
                        );
                    })}
                    {extraOptions.map((option) => {
                        const active = value === option.value;
                        return (
                            <Button
                                key={option.value}
                                type="button"
                                className="shrink-0"
                                size="sm"
                                variant={active ? "default" : "outline"}
                                aria-pressed={active}
                                onClick={() =>
                                    onChange(active ? "" : option.value)
                                }
                            >
                                {option.label}
                            </Button>
                        );
                    })}
                </>
            ) : (
                <p className="text-sm text-muted-foreground">
                    No categories yet.
                </p>
            )}
        </ScrollAreaEdgeFade>
    );
}

export default function CategoryTabs({
    value,
    onChange,
}: {
    value: string;
    onChange: (slug: string) => void;
}) {
    // Public list: the storefront used the admin endpoint here, which visitors
    // are not allowed to call, so the filter showed "No categories yet."
    const { data, isPending } = useCategories();

    return (
        <CategoryTabsView
            categories={data}
            isPending={isPending}
            value={value}
            onChange={onChange}
        />
    );
}
