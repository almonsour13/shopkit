"use client";

import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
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
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import type { AdminProduct } from "@/shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { useAddStock } from "@/features/admin/product/hooks/use-add-stock";
import {
    addStockSchema,
    type AddStockInput,
    type AddStockValues,
} from "@/features/admin/product/stock-schema";

const QUICK_ADD = [5, 10, 25, 50];

type AddStockDialogProps = {
    product: Pick<AdminProduct, "id" | "name" | "stocks" | "lowStockAt">;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function AddStockDialog({
    product,
    open,
    onOpenChange,
}: AddStockDialogProps) {
    const addStock = useAddStock();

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
        defaultValues: { quantity: "" },
    });

    // Start clean every time the dialog opens.
    useEffect(() => {
        if (open) reset({ quantity: "" });
    }, [open, reset]);

    const quantity = Number(useWatch({ control, name: "quantity" }));
    const isValidQuantity = Number.isInteger(quantity) && quantity > 0;
    const newStock = isValidQuantity ? product.stocks + quantity : null;
    const isBusy = isSubmitting || addStock.isPending;

    const currentState = getStockState(product.stocks, product.lowStockAt);
    const currentStyle = STOCK_STATE_STYLES[currentState];
    const newStyle =
        newStock !== null
            ? STOCK_STATE_STYLES[getStockState(newStock, product.lowStockAt)]
            : null;

    const addQuick = (amount: number) =>
        setValue(
            "quantity",
            String((isValidQuantity ? quantity : 0) + amount),
            { shouldDirty: true, shouldValidate: true },
        );

    const onSubmit: SubmitHandler<AddStockValues> = async ({ quantity }) => {
        try {
            await addStock.mutateAsync({ id: product.id, quantity });
            onOpenChange(false);
        } catch (e) {
            setError("root", { message: errorMessage(e) });
        }
    };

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
                            {product.name}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/40 p-4">
                        <div className="flex flex-col gap-1">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Current
                            </p>
                            <p
                                className={cn(
                                    "text-2xl font-semibold tabular-nums tracking-tight",
                                    currentState !== "ok" && currentStyle.text,
                                )}
                            >
                                {product.stocks}
                            </p>
                            {currentState !== "ok" && (
                                <p
                                    className={cn(
                                        "text-xs font-medium",
                                        currentStyle.text,
                                    )}
                                >
                                    {currentState === "out"
                                        ? "Out of stock"
                                        : "Low stock"}
                                </p>
                            )}
                        </div>

                        <ArrowRight
                            className="size-5 shrink-0 text-muted-foreground"
                            aria-hidden
                        />

                        <div className="flex flex-col gap-1 text-right">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                New
                            </p>
                            <p
                                className={cn(
                                    "text-2xl font-semibold tabular-nums tracking-tight",
                                    newStyle?.text,
                                )}
                            >
                                {newStock ?? "—"}
                            </p>
                            {isValidQuantity && (
                                <p className="text-xs font-medium tabular-nums text-primary">
                                    +{quantity}
                                </p>
                            )}
                        </div>
                    </div>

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
                                Added on top of the current stock.
                            </FieldDescription>
                        )}
                        <div className="grid grid-cols-4 gap-2 pt-1">
                            {QUICK_ADD.map((n) => (
                                <Button
                                    key={n}
                                    type="button"
                                    variant="outline"
                                    className="tabular-nums"
                                    disabled={isBusy}
                                    onClick={() => addQuick(n)}
                                >
                                    +{n}
                                </Button>
                            ))}
                        </div>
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
