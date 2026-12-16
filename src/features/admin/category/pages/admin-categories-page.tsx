"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import AddCategoryDialog from "@/features/admin/category/components/add-category-dialog";
import CategoriesList from "@/features/admin/category/components/categories-list";
import DeleteCategoryDialog from "@/features/admin/category/components/delete-category-dialog";
import EditCategoryDialog from "@/features/admin/category/components/edit-category-dialog";
import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { useAdminCategories } from "@/features/admin/category/hooks/use-admin-categories";
import { ErrorState } from "@/shared/components/error-state";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { errorMessage } from "@/shared/lib/api";
import { Plus } from "lucide-react";
import { useState } from "react";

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
    const rows = categories ?? [];

    return (
        <AdminPage>
            <AdminPageHeader title="Categories" hideMenu={false}>
                <div className="flex flex-1 items-center justify-between gap-4">
                    <div>
                        <h1>Categories</h1>
                        <p className="hidden text-sm text-muted-foreground">
                            Organize products in your storefront.
                        </p>
                    </div>
                    <AddCategoryDialog
                        trigger={
                            <Button type="button" size="lg">
                                <Plus data-icon="inline-start" aria-hidden />
                                Add category
                            </Button>
                        }
                    />
                </div>
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <TableSkeleton label="Loading categories" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : rows.length ? (
                    <CategoriesList
                        categories={rows}
                        onEdit={setEditing}
                        onDelete={setDeleting}
                    />
                ) : (
                    <Card>
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <h2 className="font-semibold">No categories yet</h2>
                            <p className="text-sm text-muted-foreground">
                                Add a category to organize your products.
                            </p>
                        </CardContent>
                    </Card>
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
