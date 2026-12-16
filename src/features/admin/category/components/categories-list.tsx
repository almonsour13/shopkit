import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

type CategoriesListProps = {
    categories: AdminCategory[];
    onEdit: (category: AdminCategory) => void;
    onDelete: (category: AdminCategory) => void;
};

export default function CategoriesList({
    categories,
    onEdit,
    onDelete,
}: CategoriesListProps) {
    return (
        <section aria-label="Category list">
            <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">Your categories</h2>
                <p className="text-sm text-muted-foreground">
                    {categories.length} shown
                </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {categories.map((category) => {
                    const productsHref = `/admin/products?category=${encodeURIComponent(category.slug)}`;

                    return (
                        <Card
                            key={category.id}
                            className="overflow-hidden transition-colors hover:border-primary/40"
                        >
                            <CardHeader className="p-0">
                                <Link
                                    href={productsHref}
                                    aria-label={`View products in ${category.name}`}
                                    className="group flex min-w-0 items-start justify-between gap-3 rounded-t-xl p-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                                >
                                    <div className="min-w-0">
                                        <CardTitle className="truncate text-base">
                                            {category.name}
                                        </CardTitle>
                                        <CardDescription className="mt-1 truncate font-mono text-xs">
                                            /{category.slug}
                                        </CardDescription>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="shrink-0 tabular-nums"
                                    >
                                        {category.productCount}{" "}
                                        {category.productCount === 1
                                            ? "product"
                                            : "products"}
                                    </Badge>
                                </Link>
                            </CardHeader>
                            <CardContent className="px-5 pb-4 pt-0">
                                <Link
                                    href={productsHref}
                                    className="flex items-center justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    Browse products
                                    <ArrowUpRight
                                        className="size-4 shrink-0 text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </CardContent>
                            <CardFooter className="justify-end gap-2 border-t px-4 py-3">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    aria-label={`Rename ${category.name}`}
                                    onClick={() => onEdit(category)}
                                >
                                    <Pencil data-icon="inline-start" aria-hidden />
                                    Rename
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    aria-label={`Remove ${category.name}`}
                                    onClick={() => onDelete(category)}
                                >
                                    <Trash2 data-icon="inline-start" aria-hidden />
                                    Remove
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </section>
    );
}
