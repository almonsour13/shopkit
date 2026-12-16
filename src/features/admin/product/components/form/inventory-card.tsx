// inventory-card.tsx
"use client";

import {
    getStockState,
    STOCK_STATE_STYLES,
} from "@/shared/lib/stock-state";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { useFormContext, useWatch } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";
import Link from "next/link";

type InventoryCardProps = {
    isEdit: boolean;
    productHref?: string;
};

export default function InventoryCard({
    isEdit,
    productHref,
}: InventoryCardProps) {
    const {
        register,
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();

    const [stocksInput, lowInput] = useWatch({
        control,
        name: ["stocks", "lowStockAt"],
    });
    const stocksText = String(stocksInput ?? "").trim();
    const lowText = String(lowInput ?? "").trim();
    const stocks = Number(stocksText);
    const lowStockAt = Number(lowText);
    const valid =
        stocksText !== "" &&
        lowText !== "" &&
        Number.isInteger(stocks) &&
        Number.isInteger(lowStockAt) &&
        stocks >= 0 &&
        lowStockAt >= 0;

    const state = valid ? getStockState(stocks, lowStockAt) : null;
    const style = state ? STOCK_STATE_STYLES[state] : null;
    const label =
        state === "out"
            ? "Out of stock"
            : state === "low"
              ? "Low stock"
              : "In stock";

    return (
        <FormCard title="Inventory">
            <div className="grid grid-cols-2 gap-4">
                <Field>
                    <FieldLabel htmlFor="stocks">
                        {isEdit ? "Stock" : "Opening stock"}
                    </FieldLabel>
                    {isEdit ? (
                        <>
                            <Input
                                id="stocks"
                                inputMode="numeric"
                                className="h-12 text-base font-semibold tabular-nums"
                                value={stocksText}
                                disabled
                                aria-describedby="stocks-edit-description"
                            />
                            <input type="hidden" {...register("stocks")} />
                            <FieldDescription id="stocks-edit-description">
                                Stock can&apos;t be changed here. Use Add stock or Count in{" "}
                                {productHref ? (
                                    <Link
                                        href={productHref}
                                        className="underline underline-offset-4 hover:text-foreground"
                                    >
                                        product inventory
                                    </Link>
                                ) : (
                                    "product inventory"
                                )}{" "}
                                to update it.
                            </FieldDescription>
                        </>
                    ) : (
                        <>
                            <Input
                                id="stocks"
                                inputMode="numeric"
                                className="h-12 text-base font-semibold tabular-nums"
                                placeholder="0"
                                aria-invalid={Boolean(errors.stocks)}
                                {...register("stocks")}
                            />
                            <FieldError>{errors.stocks?.message}</FieldError>
                        </>
                    )}
                </Field>
                <Field>
                    <FieldLabel htmlFor="lowStockAt">
                        Low-stock alert
                    </FieldLabel>
                    <Input
                        id="lowStockAt"
                        inputMode="numeric"
                        className="h-12 text-base tabular-nums"
                        placeholder="5"
                        aria-invalid={Boolean(errors.lowStockAt)}
                        {...register("lowStockAt")}
                    />
                    {errors.lowStockAt ? (
                        <FieldError>{errors.lowStockAt.message}</FieldError>
                    ) : (
                        <FieldDescription>
                            Warn at or below this number.
                        </FieldDescription>
                    )}
                </Field>
            </div>

            {style && (
                <p
                    className="flex items-center gap-2 text-sm"
                    aria-live="polite"
                >
                    <span
                        className={cn("size-2 rounded-full", style.bgColor)}
                        aria-hidden
                    />
                    <span className={cn("font-medium", style.text)}>
                        {label}
                    </span>
                    <span className="text-muted-foreground">
                        with these values
                    </span>
                </p>
            )}
        </FormCard>
    );
}
