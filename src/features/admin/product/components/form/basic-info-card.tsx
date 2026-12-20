// features/admin/product/components/form/basic-info-card.tsx
"use client";

import { AddCategoryDialog, useAdminCategories } from "@/features/admin/category";
import { useHasPermission } from "@/features/auth";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";

type Category = { id: string; name: string };

const NONE = "none";

export default function BasicInfoCard({
    currentCategory,
}: {
    /** the product's own category, kept selectable even if the list hides it */
    currentCategory?: Category | null;
}) {
    const {
        register,
        control,
        setValue,
        formState: { errors },
    } = useFormContext<ProductFormInput>();
    const { data: categories } = useAdminCategories();
    const canManageCategories = useHasPermission("categories.manage");

    // covers the gap between creating a category and the list refetching
    const [created, setCreated] = useState<Category[]>([]);

    const items = useMemo(() => {
        const byId = new Map<string, Category>();
        for (const c of [
            ...(categories ?? []),
            ...(currentCategory ? [currentCategory] : []),
            ...created,
        ]) {
            byId.set(c.id, { id: c.id, name: c.name });
        }

        return [
            { value: NONE, label: "No category" },
            ...[...byId.values()]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((c) => ({ value: c.id, label: c.name })),
        ];
    }, [categories, currentCategory, created]);

    return (
        <FormCard title="Basic information">
            <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                    id="name"
                    autoComplete="off"
                    className="h-12 text-base font-medium"
                    placeholder="e.g. Tidal Spinning Rod AB123"
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                />
                <FieldError>{errors.name?.message}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="description">
                    Description
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                        Optional
                    </span>
                </FieldLabel>
                <Textarea
                    id="description"
                    className="min-h-32 resize-none py-2 shadow-none"
                    placeholder="Key features, materials, size, what's included..."
                    aria-invalid={Boolean(errors.description)}
                    {...register("description")}
                />
                <FieldError>{errors.description?.message}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="categoryId">Category</FieldLabel>
                <div className="flex items-center gap-2">
                    <Controller
                        control={control}
                        name="categoryId"
                        render={({ field }) => (
                            <Select
                                items={items}
                                value={field.value ?? NONE}
                                onValueChange={(value) =>
                                    field.onChange(
                                        value === NONE ? null : value,
                                    )
                                }
                            >
                                <SelectTrigger
                                    id="categoryId"
                                    ref={field.ref}
                                    className="h-12 w-full"
                                    onBlur={field.onBlur}
                                    aria-invalid={Boolean(errors.categoryId)}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {items.map((item) => (
                                        <SelectItem
                                            key={item.value}
                                            value={item.value}
                                            className={
                                                item.value === NONE
                                                    ? "text-muted-foreground"
                                                    : undefined
                                            }
                                        >
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {canManageCategories && (
                        <AddCategoryDialog
                            onCreated={(c) => {
                                setCreated((prev) => [
                                    ...prev,
                                    { id: c.id, name: c.name },
                                ]);
                                setValue("categoryId", c.id, {
                                    shouldDirty: true,
                                    shouldValidate: true,
                                });
                            }}
                        />
                    )}
                </div>
                {errors.categoryId ? (
                    <FieldError>{errors.categoryId.message}</FieldError>
                ) : (
                    <FieldDescription>
                        Helps customers find this product in the store.
                    </FieldDescription>
                )}
            </Field>
        </FormCard>
    );
}
