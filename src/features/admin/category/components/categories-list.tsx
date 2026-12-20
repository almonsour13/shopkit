"use client";

import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { useHasPermission } from "@/features/auth";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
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
    const canManage = useHasPermission("categories.manage");
    const canViewProducts = useHasPermission("products.view");

    return (
        <section aria-label="Category list">
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>Category</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Products</TableHead>
                            {canManage && (
                                <TableHead className="w-16 text-right">
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((category) => {
                            const productsHref = `/admin/products?category=${encodeURIComponent(category.slug)}`;

                            return (
                                <TableRow key={category.id}>
                                    <TableCell>
                                        {canViewProducts ? (
                                            <Link
                                                href={productsHref}
                                                className="font-medium hover:underline"
                                            >
                                                {category.name}
                                            </Link>
                                        ) : (
                                            <span className="font-medium">
                                                {category.name}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="font-mono text-sm text-muted-foreground">
                                        /{category.slug}
                                    </TableCell>
                                    <TableCell className="tabular-nums text-muted-foreground">
                                        {category.productCount}
                                    </TableCell>
                                    {canManage && (
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger
                                                    render={
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Actions for ${category.name}`}
                                                        />
                                                    }
                                                >
                                                    <Ellipsis aria-hidden />
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        onClick={() =>
                                                            onEdit(category)
                                                        }
                                                    >
                                                        <Pencil aria-hidden />
                                                        Rename
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={() =>
                                                            onDelete(category)
                                                        }
                                                    >
                                                        <Trash2 aria-hidden />
                                                        Remove
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    )}
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </Card>
        </section>
    );
}
