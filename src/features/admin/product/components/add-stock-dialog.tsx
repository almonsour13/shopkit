"use client";

import QuickAddStockButtons from "@/features/admin/product/components/quick-add-stock-buttons";
import StockChangePreview from "@/features/admin/product/components/stock-change-preview";
import { useAddStock } from "@/features/admin/product/hooks/use-add-stock";
import {
    addStockSchema,
    type AddStockInput,
    type AddStockValues,
} from "@/features/admin/product/stock-schema";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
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
import { errorMessage } from "@/shared/lib/api";
import type { AdminProduct } from "@/shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";

type StockTargetVariant = Pick<
    AdminProduct["variants"][number],
    "id" | "label" | "stocks" | "lowStockAt" | "isActive" | "deletedAt"
>;

type AddStockDialogProps = {
    product: Pick<AdminProduct, "id" | "name" | "stocks" | "lowStockAt"> & {
        variants?: StockTargetVariant[];
    };
    /** Preselects one variant (used from inventory rows). */
    variantId?: string;
    variantLabel?: string | null;
    /** Quantity filled in when the dialog opens, e.g. a restock suggestion. */
    suggestedQuantity?: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function AddStockDialog({
    product,
    variantId,
    variantLabel,
    suggestedQuantity,
    open,
    onOpenChange,
}: AddStockDialogProps) {
    const addStock = useAddStock();
    const availableVariants = useMemo(
        () =>
            (product.variants ?? []).filter(
                (variant) => variant.isActive && !variant.deletedAt,
            ),
        [product.variants],
    );
    const showPicker = !variantId && availableVariants.length > 1;
    const [chosenVariantId, setChosenVariantId] = useState<string>(
        () => variantId ?? availableVariants[0]?.id ?? "",
    );
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) {
            setChosenVariantId(variantId ?? availableVariants[0]?.id ?? "");
        }
    }
    const selectedVariantId = availableVariants.some(
        (variant) => variant.id === chosenVariantId,
    )
        ? chosenVariantId
        : (variantId ?? availableVariants[0]?.id ?? "");
    const chosenVariant =
        showPicker || variantId
            ? availableVariants.find(
                  (variant) => variant.id === (variantId ?? selectedVariantId),
              )
            : undefined;

    const currentStock = chosenVariant?.stocks ?? product.stocks;
    const lowStockAt = chosenVariant?.lowStockAt ?? product.lowStockAt;
    const targetVariantId =
        variantId ??
        (showPicker ? selectedVariantId : availableVariants[0]?.id);

    const {
        register,
        control,
        handleSubmit,
        reset,
        setValue,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<AddStockInput, unknown, AddStockValues>({
        resolver: zodResolver(addStockSchema),
        defaultValues: { quantity: "", note: "" },
    });

    useEffect(() => {
        if (open) {
            reset({
                quantity: suggestedQuantity ? String(suggestedQuantity) : "",
                note: "",
            });
        }
    }, [open, reset, suggestedQuantity]);

    const quantity = Number(useWatch({ control, name: "quantity" }));
    const isValidQuantity = Number.isInteger(quantity) && quantity > 0;
    const newStock = isValidQuantity ? currentStock + quantity : null;
    const isBusy = isSubmitting || addStock.isPending;
    const addQuick = (amount: number) =>
        setValue(
            "quantity",
            String((isValidQuantity ? quantity : 0) + amount),
            {
                shouldDirty: true,
                shouldValidate: true,
            },
        );

    const onSubmit: SubmitHandler<AddStockValues> = async ({
        quantity,
        note,
    }) => {
        try {
            await addStock.mutateAsync({
                id: product.id,
                variantId: targetVariantId,
                quantity,
                note,
            });
            onOpenChange(false);
        } catch (e) {
            setError("root", { message: errorMessage(e) });
        }
    };

    const shownLabel =
        chosenVariant?.label ?? variantLabel ?? null;
    const displayName =
        shownLabel && shownLabel !== "Default"
            ? `${product.name} · ${shownLabel}`
            : product.name;

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => !isBusy && onOpenChange(next)}
        >
            <DialogContent className="sm:max-w-md">
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="flex flex-col gap-5"
                >
                    <DialogHeader>
                        <DialogTitle>Add stock</DialogTitle>
                        <DialogDescription className="truncate">
                            {displayName}
                        </DialogDescription>
                    </DialogHeader>

                    {showPicker && (
                        <Field>
                            <FieldLabel htmlFor="add-stock-variant">
                                Variant
                            </FieldLabel>
                            <Select
                                items={availableVariants.map((variant) => ({
                                    value: variant.id,
                                    label: variant.label,
                                }))}
                                value={selectedVariantId}
                                onValueChange={(value) =>
                                    setChosenVariantId(value ?? "")
                                }
                            >
                                <SelectTrigger
                                    id="add-stock-variant"
                                    className="h-12 w-full"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableVariants.map((variant) => (
                                        <SelectItem
                                            key={variant.id}
                                            value={variant.id}
                                        >
                                            {variant.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    )}

                    <StockChangePreview
                        currentStock={currentStock}
                        lowStockAt={lowStockAt}
                        quantity={quantity}
                        isValidQuantity={isValidQuantity}
                        newStock={newStock}
                    />
                    <Field>
                        <FieldLabel htmlFor="quantity">
                            Quantity to add
                        </FieldLabel>
                        <Input
                            id="quantity"
                            inputMode="numeric"
                            className="h-12 text-lg font-semibold tabular-nums"
                            placeholder="0"
                            autoComplete="off"
                            autoFocus
                            aria-invalid={Boolean(errors.quantity)}
                            {...register("quantity")}
                        />
                        {errors.quantity ? (
                            <FieldError>{errors.quantity.message}</FieldError>
                        ) : (
                            <FieldDescription>
                                {suggestedQuantity
                                    ? "Filled in from recent sales. Change it if you received a different amount."
                                    : "Added on top of the current stock."}
                            </FieldDescription>
                        )}
                        <QuickAddStockButtons
                            disabled={isBusy}
                            onSelect={addQuick}
                        />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="stock-adjustment-reason">
                            Reason
                        </FieldLabel>
                        <Textarea
                            id="stock-adjustment-reason"
                            maxLength={200}
                            placeholder="e.g. Supplier delivery, purchase order or damaged-stock replacement"
                            aria-invalid={Boolean(errors.note)}
                            {...register("note")}
                        />
                        {errors.note && (
                            <FieldError>{errors.note.message}</FieldError>
                        )}
                    </Field>
                    {errors.root && (
                        <FieldError>{errors.root.message}</FieldError>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            size="xl"
                            disabled={isBusy}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" size="xl" disabled={isBusy}>
                            {isBusy
                                ? "Adding..."
                                : isValidQuantity
                                  ? `Add ${quantity} ${quantity === 1 ? "unit" : "units"}`
                                  : "Add stock"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
