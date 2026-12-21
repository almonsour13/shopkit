"use client";

import FormCard from "@/features/admin/product/components/form/form-card";
import VariantRow from "@/features/admin/product/components/form/variant-row";
import {
    emptyVariantFormValue,
    type ProductFormInput,
} from "@/features/admin/product/schema";
import { Button } from "@/shared/components/ui/button";
import { Plus } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";

export default function VariantsCard() {
    const {
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();

    const { fields, append, remove } = useFieldArray({
        control,
        name: "variants",
        keyName: "fieldKey",
    });

    const variants = useWatch({ control, name: "variants" }) ?? [];
    const totalStock = variants.reduce(
        (sum, variant) => sum + (Number(variant?.stocks) || 0),
        0,
    );
    const activeCount = variants.filter(
        (variant) => variant?.isActive !== false,
    ).length;

    const variantsError =
        errors.variants && !Array.isArray(errors.variants)
            ? errors.variants.message
            : undefined;
    const rootVariantsError = errors.variants?.root?.message;

    const handleAdd = () => {
        // Start a new variant with the same price as the first one.
        const first = variants[0];
        append(
            emptyVariantFormValue({
                price: first ? String(first.price ?? "") : "",
                costPrice: first ? String(first.costPrice ?? "") : "",
                isActive: true,
            }),
        );
    };

    return (
        <FormCard
            title="Variants & pricing"
            description="Each variant has its own SKU, price, stock and low-stock alert. A plain product needs just one default variant."
        >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">
                    {variants.length} {variants.length === 1 ? "variant" : "variants"}
                    {variants.length > 0 &&
                        ` · ${activeCount} active · ${totalStock} in stock`}
                </span>
            </div>

            {(variantsError || rootVariantsError) && (
                <p role="alert" className="text-sm text-destructive">
                    {variantsError ?? rootVariantsError}
                </p>
            )}

            <div className="flex flex-col gap-3">
                {fields.map((field, index) => (
                    <VariantRow
                        key={field.fieldKey}
                        index={index}
                        canRemove={fields.length > 1}
                        onRemove={() => remove(index)}
                    />
                ))}
            </div>

            <Button
                type="button"
                variant="outline"
                onClick={handleAdd}
                disabled={fields.length >= 50}
                className="w-full"
            >
                <Plus className="size-4" aria-hidden />
                Add variant
            </Button>
        </FormCard>
    );
}
