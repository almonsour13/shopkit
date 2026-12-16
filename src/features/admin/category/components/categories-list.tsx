import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Pencil, Trash2 } from "lucide-react";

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
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Store categories</CardTitle>
                <CardDescription>
                    Rename categories or remove ones that are no longer in use.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                {categories.map((category) => (
                    <article
                        key={category.id}
                        className="flex flex-col gap-4 rounded-lg border p-4  sm:justify-between"
                    >
                        <div className="flex min-w-0 flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="font-semibold">
                                    {category.name}
                                </h2>
                                <Badge variant="secondary">
                                    {category.productCount}{" "}
                                    {category.productCount === 1
                                        ? "product"
                                        : "products"}
                                </Badge>
                            </div>
                            <p className="truncate font-mono text-sm text-muted-foreground">
                                /{category.slug}
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => onEdit(category)}
                            >
                                <Pencil data-icon="inline-start" aria-hidden />
                                Rename
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => onDelete(category)}
                            >
                                <Trash2 data-icon="inline-start" aria-hidden />
                                Remove
                            </Button>
                        </div>
                    </article>
                ))}
            </CardContent>
        </Card>
    );
}
