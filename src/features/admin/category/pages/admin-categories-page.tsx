"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import AddCategoryDialog from "@/features/admin/category/components/add-category-dialog";
import CategoriesList from "@/features/admin/category/components/categories-list";
import DeleteCategoryDialog from "@/features/admin/category/components/delete-category-dialog";
import EditCategoryDialog from "@/features/admin/category/components/edit-category-dialog";
import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { useAdminCategories } from "@/features/admin/category/hooks/use-admin-categories";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";

export default function AdminCategoriesPage() {
    const {
        data: categories,
        isPending,
        isError,
        error,
        refetch,
    } = useAdminCategories();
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
    const assignedProducts = rows.reduce(
        (total, category) => total + category.productCount,
        0,
    );

    return (
        <AdminPage>
            <AdminPageHeader title="Categories">
                <div className="flex flex-1 items-center justify-between gap-3">
                    <h1>Categories</h1>
                    <AddCategoryDialog
                        trigger={
                            <Button type="button" size="lg">
                                <Plus data-icon="inline-start" aria-hidden />
                                <span className="hidden sm:inline">
                                    Add category
                                </span>
                                <span className="sm:hidden">Add</span>
                            </Button>
                        }
                    />
                </div>
            </AdminPageHeader>
            <AdminPageContent contentClassName="gap-6 py-6 sm:py-8">
                {isPending ? (
                    <TableSkeleton label="Loading categories" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : (
                    <>
                        <section
                            aria-label="Category overview"
                            className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <SearchInput
                                search={search}
                                onSearchChange={setSearch}
                                label="Search categories"
                                placeholder="Search categories or slugs..."
                                className="w-full sm:w-80"
                            />
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                <p>
                                    <span className="font-semibold tabular-nums text-foreground">
                                        {rows.length}
                                    </span>{" "}
                                    {rows.length === 1 ? "category" : "categories"}
                                </p>
                                <p>
                                    <span className="font-semibold tabular-nums text-foreground">
                                        {assignedProducts}
                                    </span>{" "}
                                    {assignedProducts === 1
                                        ? "assigned product"
                                        : "assigned products"}
                                </p>
                            </div>
                        </section>

                        {rows.length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                                    <h2 className="font-semibold">
                                        No categories yet
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Add a category to organize your products.
                                    </p>
                                </CardContent>
                            </Card>
                        ) : filteredRows.length > 0 ? (
                            <CategoriesList
                                categories={filteredRows}
                                onEdit={setEditing}
                                onDelete={setDeleting}
                            />
                        ) : (
                            <Card>
                                <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                                    <h2 className="font-semibold">
                                        No matching categories
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Try another name or slug, or clear your search.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setSearch("")}
                                    >
                                        Clear search
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </>
                )}
            </AdminPageContent>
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
        </AdminPage>
    );
}
