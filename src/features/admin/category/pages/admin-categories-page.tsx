"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import AddCategoryDialog from "@/features/admin/category/components/add-category-dialog";
import CategoriesList from "@/features/admin/category/components/categories-list";
import DeleteCategoryDialog from "@/features/admin/category/components/delete-category-dialog";
import EditCategoryDialog from "@/features/admin/category/components/edit-category-dialog";
import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import {
    useAdminCategories,
    useUncategorizedProductCount,
} from "@/features/admin/category/hooks/use-admin-categories";
import { UNCATEGORIZED_FILTER } from "@/features/admin/product/constants";
import { useHasPermission } from "@/features/auth";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function AdminCategoriesPage() {
    const canManage = useHasPermission("categories.manage");
    const canViewProducts = useHasPermission("products.view");
    const {
        data: categories,
        isPending,
        isError,
        error,
        refetch,
    } = useAdminCategories();
    const { data: uncategorized = 0 } = useUncategorizedProductCount();
    const [editing, setEditing] = useState<AdminCategory | null>(null);
    const [deleting, setDeleting] = useState<AdminCategory | null>(null);
    const [search, setSearch] = useState("");
    const rows = useMemo(() => categories ?? [], [categories]);
    const normalizedSearch = search.trim().toLowerCase();
    const filteredRows = useMemo(
        () =>
            normalizedSearch
                ? rows.filter(
                      ({ name, slug }) =>
                          name.toLowerCase().includes(normalizedSearch) ||
                          slug.toLowerCase().includes(normalizedSearch),
                  )
                : rows,
        [normalizedSearch, rows],
    );
    return (
        <AdminPage>
            <AdminPageHeader title="Categories">
                <h1>Categories</h1>
                {canManage && (
                    <AddCategoryDialog
                        trigger={
                            <Button
                                type="button"
                                size="xl"
                                className="ml-auto shrink-0"
                                aria-label="Add category"
                            >
                                <span className="hidden sm:block">
                                    Add category
                                </span>
                                <Plus className="size-5" aria-hidden />
                            </Button>
                        }
                    />
                )}
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <TableSkeleton label="Loading categories" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <SearchInput
                                search={search}
                                onSearchChange={setSearch}
                                label="Search categories"
                                placeholder="Search categories or slugs..."
                                className="w-full sm:max-w-sm"
                            />
                            <p className="text-sm text-muted-foreground">
                                {rows.length}{" "}
                                {rows.length === 1 ? "category" : "categories"}
                            </p>
                        </div>

                        {uncategorized > 0 && (
                            <p className="rounded-lg border bg-card p-3 text-sm">
                                <span className="font-medium tabular-nums">
                                    {uncategorized}{" "}
                                    {uncategorized === 1
                                        ? "product has"
                                        : "products have"}{" "}
                                    no category.
                                </span>{" "}
                                <span className="text-muted-foreground">
                                    They are missing from category filters in
                                    your store.{" "}
                                </span>
                                {canViewProducts && (
                                    <Link
                                        href={`/admin/products?category=${UNCATEGORIZED_FILTER}`}
                                        className="text-primary underline-offset-2 hover:underline"
                                    >
                                        View{" "}
                                        {uncategorized === 1 ? "it" : "them"}
                                    </Link>
                                )}
                            </p>
                        )}

                        {rows.length === 0 ? (
                            <EmptyState
                                title="No categories yet"
                                description="Add a category to organize your products."
                            />
                        ) : filteredRows.length > 0 ? (
                            <CategoriesList
                                categories={filteredRows}
                                onEdit={setEditing}
                                onDelete={setDeleting}
                            />
                        ) : (
                            <EmptyState
                                title="No matching categories"
                                description="Try another name or slug, or clear your search."
                                action={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setSearch("")}
                                    >
                                        Clear search
                                    </Button>
                                }
                            />
                        )}
                    </>
                )}
            </AdminPageContent>
            {canManage && (
                <>
                    <EditCategoryDialog
                        key={editing?.id ?? "closed"}
                        category={editing}
                        onOpenChange={(open) => !open && setEditing(null)}
                    />
                    <DeleteCategoryDialog
                        key={deleting?.id ?? "closed"}
                        category={deleting}
                        onOpenChange={(open) => !open && setDeleting(null)}
                    />
                </>
            )}
        </AdminPage>
    );
}
