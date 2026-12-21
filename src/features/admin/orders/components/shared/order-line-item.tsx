"use client";

import OrderQuantityStepper from "@/features/admin/orders/components/shared/quantity-stepper";
import { Image } from "@/shared/components/image";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

type OrderLineItemProps = {
    name: string;
    variantLabel?: string | null;
    sku?: string;
    imageUrl: string | null;
    unitPrice: number;
    quantity: number;
    max: number;
    lineTotal: number;
    disabled?: boolean;
    priceNote?: ReactNode;
    hint?: ReactNode;
    onQuantityChange: (quantity: number) => void;
    onRemove: () => void;
};

export default function OrderLineItem({
    name,
    variantLabel,
    sku,
    imageUrl,
    unitPrice,
    quantity,
    max,
    lineTotal,
    disabled = false,
    priceNote,
    hint,
    onQuantityChange,
    onRemove,
}: OrderLineItemProps) {
    const [isFlashing, setIsFlashing] = useState(true);
    const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Flash only when a new order line is mounted.
    useEffect(() => {
        flashTimer.current = setTimeout(() => {
            setIsFlashing(false);
            flashTimer.current = null;
        }, 1200);

        return () => {
            if (flashTimer.current) {
                clearTimeout(flashTimer.current);
            }
        };
    }, []);

    return (
        <li
            className={cn(
                "flex gap-3 p-4 transition-colors",
                disabled ? "opacity-70" : "hover:bg-muted/40",
                isFlashing && "animate-added-flash",
            )}
        >
            <div className="relative flex aspect-square size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                <Image
                    src={imageSrc(imageUrl)}
                    alt=""
                    fill
                    sizes="64px"
                    className="size-full object-cover"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="line-clamp-2 font-medium leading-snug">
                            {name}
                        </p>

                        {variantLabel &&
                            variantLabel !== "Default" && (
                                <p className="truncate text-xs font-medium text-muted-foreground">
                                    {variantLabel}
                                </p>
                            )}

                        {sku && (
                            <p className="truncate text-xs text-muted-foreground">
                                <span className="font-mono">{sku}</span>
                            </p>
                        )}

                        <p className="text-sm tabular-nums text-muted-foreground">
                            <MoneyText value={unitPrice} /> each
                        </p>

                        {priceNote}
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-mr-2 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Remove ${name}`}
                        disabled={disabled}
                        onClick={onRemove}
                    >
                        <Trash2 aria-hidden />
                    </Button>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <OrderQuantityStepper
                        quantity={quantity}
                        max={max}
                        label={name}
                        disabled={disabled}
                        onChange={onQuantityChange}
                    />

                    <span className="text-base font-semibold tabular-nums">
                        <MoneyText value={lineTotal} />
                    </span>
                </div>

                {hint}
            </div>
        </li>
    );
}
