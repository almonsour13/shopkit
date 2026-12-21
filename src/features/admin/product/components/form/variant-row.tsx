"use client";

import {
    formVariantLabel,
    type ProductFormInput,
} from "@/features/admin/product/schema";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Switch } from "@/shared/components/ui/switch";
import { cn } from "@/shared/lib/utils";
import { Plus, Trash2, X } from "lucide-react";
import {
    Controller,
    useFieldArray,
    useFormContext,
    useWatch,
} from "react-hook-form";

type VariantRowProps = {
    index: number;
    canRemove: boolean;
    onRemove: () => void;
};

const OPTION_PRESETS = [
    { name: "Size", value: "Small" },
    { name: "Color", value: "Black" },
];

export default function VariantRow({
    index,
    canRemove,
    onRemove,
}: VariantRowProps) {
    const {
        register,
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();

    const {
        fields: optionFields,
        append: appendOption,
        remove: removeOption,
    } = useFieldArray({
        control,
        name: `variants.${index}.options`,
        keyName: "optionKey",
    });

    const variant = useWatch({ control, name: `variants.${index}` });
    const variantErrors = errors.variants?.[index];
    const label = formVariantLabel(variant?.options);
    const optionsError = variantErrors?.options?.message;
    const optionArrayError = variantErrors?.options?.root?.message;

    return (
        <fieldset
            className={cn(
                "flex flex-col gap-4 rounded-lg border p-4",
                variant?.isActive === false && "bg-muted/40",
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <legend className="text-sm font-semibold">
                        {label === "Default" ? "Default variant" : label}
                    </legend>
                    {variant?.isActive === false && (
                        <Badge variant="outline">Inactive</Badge>
                    )}
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={onRemove}
                    disabled={!canRemove}
                    title={
                        canRemove
                            ? "Remove this variant"
                            : "A product needs at least one variant"
                    }
                    aria-label={`Remove variant ${label}`}
                >
                    <Trash2 className="size-4" aria-hidden />
                    Remove
                </Button>
            </div>

            <div className="flex flex-col gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Options
                </p>
                {optionFields.length === 0 ? (
                    <FieldDescription>
                        No options: this is the plain default variant. Add an
                        option such as Size or Color to sell variations.
                    </FieldDescription>
                ) : (
                    <div className="flex flex-col gap-2">
                        {optionFields.map((option, optionIndex) => (
                            <div
                                key={option.optionKey}
                                className="grid grid-cols-[1fr_1fr_auto] gap-2"
                            >
                                <Input
                                    aria-label={`Option name ${optionIndex + 1}`}
                                    placeholder="Size"
                                    {...register(
                                        `variants.${index}.options.${optionIndex}.name`,
                                    )}
                                />
                                <Input
                                    aria-label={`Option value ${optionIndex + 1}`}
                                    placeholder="Medium"
                                    {...register(
                                        `variants.${index}.options.${optionIndex}.value`,
                                    )}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Remove option ${optionIndex + 1}`}
                                    onClick={() => removeOption(optionIndex)}
                                >
                                    <X className="size-4" aria-hidden />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
                {(optionsError || optionArrayError) && (
                    <FieldError>{optionsError ?? optionArrayError}</FieldError>
                )}
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => appendOption({ name: "", value: "" })}
                    >
                        <Plus className="size-3.5" aria-hidden />
                        Add option
                    </Button>
                    {optionFields.length === 0 &&
                        OPTION_PRESETS.map((preset) => (
                            <Button
                                key={preset.name}
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    appendOption({
                                        name: preset.name,
                                        value: "",
                                    })
                                }
                            >
                                {preset.name}
                            </Button>
                        ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Field>
                    <FieldLabel htmlFor={`variants.${index}.price`}>
                        Price
                    </FieldLabel>
                    <Input
                        id={`variants.${index}.price`}
                        inputMode="decimal"
                        placeholder="0.00"
                        className="tabular-nums"
                        aria-invalid={Boolean(variantErrors?.price)}
                        {...register(`variants.${index}.price`)}
                    />
                    {variantErrors?.price && (
                        <FieldError>{variantErrors.price.message}</FieldError>
                    )}
                </Field>
                <Field>
                    <FieldLabel htmlFor={`variants.${index}.costPrice`}>
                        Cost price
                    </FieldLabel>
                    <Input
                        id={`variants.${index}.costPrice`}
                        inputMode="decimal"
                        placeholder="0.00"
                        className="tabular-nums"
                        aria-invalid={Boolean(variantErrors?.costPrice)}
                        {...register(`variants.${index}.costPrice`)}
                    />
                    {variantErrors?.costPrice && (
                        <FieldError>{variantErrors.costPrice.message}</FieldError>
                    )}
                </Field>
                <Field>
                    <FieldLabel htmlFor={`variants.${index}.stocks`}>
                        Stock
                    </FieldLabel>
                    <Input
                        id={`variants.${index}.stocks`}
                        inputMode="numeric"
                        placeholder="0"
                        className="tabular-nums"
                        aria-invalid={Boolean(variantErrors?.stocks)}
                        {...register(`variants.${index}.stocks`)}
                    />
                    {variantErrors?.stocks && (
                        <FieldError>{variantErrors.stocks.message}</FieldError>
                    )}
                </Field>
                <Field>
                    <FieldLabel htmlFor={`variants.${index}.lowStockAt`}>
                        Low-stock alert
                    </FieldLabel>
                    <Input
                        id={`variants.${index}.lowStockAt`}
                        inputMode="numeric"
                        placeholder="5"
                        className="tabular-nums"
                        aria-invalid={Boolean(variantErrors?.lowStockAt)}
                        {...register(`variants.${index}.lowStockAt`)}
                    />
                    {variantErrors?.lowStockAt && (
                        <FieldError>
                            {variantErrors.lowStockAt.message}
                        </FieldError>
                    )}
                </Field>
                <Field className="col-span-2">
                    <FieldLabel htmlFor={`variants.${index}.sku`}>
                        SKU
                    </FieldLabel>
                    <Input
                        id={`variants.${index}.sku`}
                        placeholder="Generated automatically if left blank"
                        className="font-mono"
                        aria-invalid={Boolean(variantErrors?.sku)}
                        {...register(`variants.${index}.sku`)}
                    />
                    {variantErrors?.sku ? (
                        <FieldError>{variantErrors.sku.message}</FieldError>
                    ) : (
                        <FieldDescription>
                            Leave blank to generate one automatically.
                        </FieldDescription>
                    )}
                </Field>
            </div>

            <div className="flex items-center justify-between gap-4 border-t pt-4">
                <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">Available to buy</span>
                    <span className="text-xs text-muted-foreground">
                        Turn off to hide this variant while keeping its history.
                    </span>
                </div>
                <Controller
                    control={control}
                    name={`variants.${index}.isActive`}
                    render={({ field }) => (
                        <Switch
                            aria-label={`Variant ${label} available to buy`}
                            checked={field.value !== false}
                            onCheckedChange={field.onChange}
                        />
                    )}
                />
            </div>
        </fieldset>
    );
}
