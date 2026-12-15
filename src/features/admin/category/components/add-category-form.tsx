"use client";

import CategoryNameFields from "@/features/admin/category/components/category-name-fields";
import { Button } from "@/shared/components/ui/button";
import {
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { FieldError } from "@/shared/components/ui/field";
import type { CategoryFormValues } from "@/features/admin/category/schema";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { FormEventHandler } from "react";

type AddCategoryFormProps = {
    register: UseFormRegister<CategoryFormValues>;
    errors: FieldErrors<CategoryFormValues>;
    duplicate: boolean;
    trimmed: string;
    slug: string;
    isBusy: boolean;
    canSubmit: boolean;
    onCancel: () => void;
    onSubmit: FormEventHandler<HTMLFormElement>;
};

export default function AddCategoryForm({
    register,
    errors,
    duplicate,
    trimmed,
    slug,
    isBusy,
    canSubmit,
    onCancel,
    onSubmit,
}: AddCategoryFormProps) {
    return (
        <DialogContent className="sm:max-w-md">
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
                <DialogHeader>
                    <DialogTitle>Add category</DialogTitle>
                    <DialogDescription>
                        Categories group products in the store and in this list.
                    </DialogDescription>
                </DialogHeader>
                <CategoryNameFields
                    register={register}
                    error={errors.name?.message}
                    duplicate={duplicate}
                    trimmed={trimmed}
                    slug={slug}
                />
                {errors.root && <FieldError>{errors.root.message}</FieldError>}
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        disabled={isBusy}
                        onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" size="xl" disabled={!canSubmit}>
                        {isBusy ? "Adding..." : "Add category"}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );
}
