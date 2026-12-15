// visibility-card.tsx
"use client";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import { Switch } from "@/shared/components/ui/switch";
import { cn } from "@/shared/lib/utils";
import { Star } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { STATUS_LABELS } from "@/features/admin/product/constants";
import { PRODUCT_STATUSES, type ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";

const STATUS_HINTS: Record<string, string> = {
    ACTIVE: "Visible and purchasable in the store.",
    DRAFT: "Hidden from the store until you publish it.",
    ARCHIVED: "Hidden from the store and kept for your records.",
};

export default function VisibilityCard() {
    const {
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();

    return (
        <FormCard title="Visibility">
            <Field>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                        <>
                            <Select
                                value={field.value}
                                onValueChange={field.onChange}
                            >
                                <SelectTrigger
                                    id="status"
                                    ref={field.ref}
                                    className="w-full"
                                    onBlur={field.onBlur}
                                    aria-invalid={Boolean(errors.status)}
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {PRODUCT_STATUSES.map((item) => (
                                        <SelectItem key={item} value={item}>
                                            {STATUS_LABELS[item]}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.status ? (
                                <FieldError>{errors.status.message}</FieldError>
                            ) : (
                                <FieldDescription>
                                    {STATUS_HINTS[field.value] ??
                                        "Only active products are shown in the store."}
                                </FieldDescription>
                            )}
                        </>
                    )}
                />
            </Field>

            <Controller
                control={control}
                name="featured"
                render={({ field }) => (
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors",
                            field.value && "border-primary/40 bg-primary/5",
                        )}
                    >
                        <div className="flex items-start gap-3">
                            <Star
                                className={cn(
                                    "mt-0.5 size-4 shrink-0",
                                    field.value
                                        ? "fill-current text-secondary-foreground"
                                        : "text-muted-foreground",
                                )}
                                aria-hidden
                            />
                            <div className="flex flex-col gap-1">
                                <FieldLabel htmlFor="featured">
                                    Featured
                                </FieldLabel>
                                <p className="text-sm text-muted-foreground">
                                    Highlight this product in the store.
                                </p>
                            </div>
                        </div>
                        <Switch
                            id="featured"
                            checked={field.value}
                            onCheckedChange={field.onChange}
                        />
                    </div>
                )}
            />
        </FormCard>
    );
}
