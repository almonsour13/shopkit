// pricing-card.tsx
"use client";

import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";
import { useFormContext, useWatch } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";
import FormCard from "@/features/admin/product/components/form/form-card";

export default function PricingCard() {
    const {
        register,
        control,
        formState: { errors },
    } = useFormContext<ProductFormInput>();

    // live profit-per-unit under the pricing fields
    const [priceInput, costInput] = useWatch({
        control,
        name: ["price", "costPrice"],
    });
    const priceText = String(priceInput ?? "").trim();
    const costText = String(costInput ?? "").trim();
    const price = Number(priceText);
    const cost = Number(costText);
    const showMargin =
        priceText !== "" &&
        costText !== "" &&
        Number.isFinite(price) &&
        Number.isFinite(cost) &&
        price > 0;
    const profit = price - cost;
    const margin = showMargin ? (profit / price) * 100 : 0;
    const losing = profit < 0;
    const costShare = showMargin
        ? Math.min(100, Math.max(0, (cost / price) * 100))
        : 0;

    return (
        <FormCard
            title="Pricing"
            description="Cost price is private and never shown to customers."
        >
            <div className="grid grid-cols-2 gap-4">
                <Field>
                    <FieldLabel htmlFor="price">Price</FieldLabel>
                    <Input
                        id="price"
                        inputMode="decimal"
                        className="h-11 text-base font-semibold tabular-nums"
                        placeholder="0.00"
                        aria-invalid={Boolean(errors.price)}
                        {...register("price")}
                    />
                    {errors.price ? (
                        <FieldError>{errors.price.message}</FieldError>
                    ) : (
                        <FieldDescription>
                            What the customer pays.
                        </FieldDescription>
                    )}
                </Field>
                <Field>
                    <FieldLabel htmlFor="costPrice">Cost price</FieldLabel>
                    <Input
                        id="costPrice"
                        inputMode="decimal"
                        className="h-11 text-base tabular-nums"
                        placeholder="0.00"
                        aria-invalid={Boolean(errors.costPrice)}
                        {...register("costPrice")}
                    />
                    {errors.costPrice ? (
                        <FieldError>{errors.costPrice.message}</FieldError>
                    ) : (
                        <FieldDescription>
                            What you pay the supplier.
                        </FieldDescription>
                    )}
                </Field>
            </div>

            <div
                className={cn(
                    "space-y-3 rounded-lg border bg-muted/40 p-4 transition-opacity",
                    !showMargin && "opacity-60",
                )}
                aria-live="polite"
            >
                <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Profit per unit
                        </p>
                        <p
                            className={cn(
                                "text-2xl font-semibold tabular-nums tracking-tight",
                                losing && "text-destructive",
                            )}
                        >
                            {showMargin ? <MoneyText value={profit} /> : "—"}
                        </p>
                    </div>
                    <div className="space-y-1 text-right">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Margin
                        </p>
                        <p
                            className={cn(
                                "text-2xl font-semibold tabular-nums tracking-tight",
                                showMargin &&
                                    (losing
                                        ? "text-destructive"
                                        : "text-emerald-600 dark:text-emerald-500"),
                            )}
                        >
                            {showMargin ? `${margin.toFixed(1)}%` : "—"}
                        </p>
                    </div>
                </div>

                <div
                    className="flex h-1.5 overflow-hidden rounded-full bg-muted"
                    aria-hidden
                >
                    <div
                        className={cn(
                            "h-full transition-[width]",
                            losing
                                ? "bg-destructive"
                                : "bg-muted-foreground/40",
                        )}
                        style={{ width: `${costShare}%` }}
                    />
                    {showMargin && !losing && (
                        <div className="h-full flex-1 bg-emerald-500" />
                    )}
                </div>
            </div>
        </FormCard>
    );
}
