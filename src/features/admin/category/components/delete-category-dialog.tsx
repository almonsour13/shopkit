"use client";

import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { useDeleteCategory } from "@/features/admin/category/hooks/use-delete-category";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { FieldError } from "@/shared/components/ui/field";
import { errorMessage } from "@/shared/lib/api";
import { useState, type FormEvent } from "react";

type DeleteCategoryDialogProps = {
    category: AdminCategory | null;
    onOpenChange: (open: boolean) => void;
};

export default function DeleteCategoryDialog({
    category,
    onOpenChange,
}: DeleteCategoryDialogProps) {
    const removeCategory = useDeleteCategory();
    const [error, setError] = useState<string | null>(null);
    const busy = removeCategory.isPending;

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!category) return;
        setError(null);
        try {
            await removeCategory.mutateAsync(category.id);
            onOpenChange(false);
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog
            open={Boolean(category)}
            onOpenChange={(open) => !busy && onOpenChange(open)}
        >
            <DialogContent className="sm:max-w-md">
                <form className="flex flex-col gap-5" onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>Remove {category?.name}?</DialogTitle>
                        <DialogDescription>
                            {category?.productCount
                                ? `${category.productCount} ${category.productCount === 1 ? "product will" : "products will"} remain in your catalog but become uncategorized.`
                                : "This category will be removed from your catalog."}
                        </DialogDescription>
                    </DialogHeader>
                    {error && <FieldError>{error}</FieldError>}
                    <DialogFooter>
                        <Button
                            type="button"
                            size="xl"
                            variant="outline"
                            disabled={busy}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" size="xl" variant="destructive" disabled={busy}>
                            {busy ? "Removing..." : "Remove category"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
