"use client";

import type { AdminCategory } from "@/features/admin/category/hooks/use-admin-categories";
import { useAdminCategories } from "@/features/admin/category/hooks/use-admin-categories";
import { useUpdateCategory } from "@/features/admin/category/hooks/use-update-category";
import { categoryFormSchema, type CategoryFormValues } from "@/features/admin/category/schema";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";

type EditCategoryDialogProps = {
    category: AdminCategory | null;
    onOpenChange: (open: boolean) => void;
};

export default function EditCategoryDialog({
    category,
    onOpenChange,
}: EditCategoryDialogProps) {
    const { data: categories } = useAdminCategories();
    const updateCategory = useUpdateCategory();
    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: { name: category?.name ?? "" },
    });
    const name = useWatch({ control, name: "name" }) ?? "";
    const trimmed = name.trim();
    const duplicate = Boolean(
        trimmed &&
            categories?.some(
                (item) =>
                    item.id !== category?.id &&
                    item.name.toLowerCase() === trimmed.toLowerCase(),
            ),
    );
    const busy = isSubmitting || updateCategory.isPending;

    useEffect(() => {
        if (category) reset({ name: category.name });
    }, [category, reset]);

    const onSubmit: SubmitHandler<CategoryFormValues> = async (values) => {
        if (!category || duplicate) return;
        try {
            await updateCategory.mutateAsync({ id: category.id, data: values });
            onOpenChange(false);
        } catch (cause) {
            setError("root", { message: errorMessage(cause) });
        }
    };

    return (
        <Dialog
            open={Boolean(category)}
            onOpenChange={(open) => !busy && onOpenChange(open)}
        >
            <DialogContent className="sm:max-w-md">
                <form
                    className="flex flex-col gap-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <DialogHeader>
                        <DialogTitle>Rename category</DialogTitle>
                        <DialogDescription>
                            The existing storefront URL will stay the same.
                        </DialogDescription>
                    </DialogHeader>
                    <Field>
                        <FieldLabel htmlFor="edit-category-name">Name</FieldLabel>
                        <Input
                            id="edit-category-name"
                            autoComplete="off"
                            autoFocus
                            className="h-12 text-base font-medium"
                            aria-invalid={Boolean(errors.name) || duplicate}
                            {...register("name")}
                        />
                        {errors.name ? (
                            <FieldError>{errors.name.message}</FieldError>
                        ) : duplicate ? (
                            <FieldError>
                                A category with this name already exists.
                            </FieldError>
                        ) : null}
                    </Field>
                    {errors.root && <FieldError>{errors.root.message}</FieldError>}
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
                        <Button
                            type="submit"
                            size="xl"
                            disabled={busy || !trimmed || duplicate}
                        >
                            {busy ? "Saving..." : "Save name"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
