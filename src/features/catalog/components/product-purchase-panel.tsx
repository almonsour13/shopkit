"use client";

import ProductStockStatus from "@/features/catalog/components/product-stock-status";
import { useOrderStore, useProductInOrder } from "@/features/order";
import { AskOnMessengerLink } from "@/shared/components/ask-on-messenger-link";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import {
    buildBackInStockQuestion,
    buildProductQuestion,
} from "@/shared/lib/messenger";
import { lineAmount } from "@/shared/lib/money";
import { cn } from "@/shared/lib/utils";
import type { Product, PublicProductVariant } from "@/shared/types";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type ProductPurchasePanelProps = {
    product: Product;
};

function matchesOptions(
    variant: PublicProductVariant,
    selected: Record<string, string>,
) {
    return Object.entries(selected).every(
        ([name, value]) => variant.options?.[name] === value,
    );
}

export default function ProductPurchasePanel({
    product,
}: ProductPurchasePanelProps) {
    const addToOrder = useOrderStore((state) => state.add);
    const variants = useMemo(() => product.variants ?? [], [product.variants]);
    const isMultiVariant = variants.length > 1;

    // Option names and their values, in the order the admin entered them.
    const optionGroups = useMemo(() => {
        const groups = new Map<string, string[]>();
        for (const variant of variants) {
            for (const [name, value] of Object.entries(variant.options ?? {})) {
                const values = groups.get(name) ?? [];
                if (!values.includes(value)) values.push(value);
                groups.set(name, values);
            }
        }
        return [...groups.entries()].map(([name, values]) => ({
            name,
            values,
        }));
    }, [variants]);

    const [selectedOptions, setSelectedOptions] = useState<
        Record<string, string>
    >(() => {
        const firstInStock =
            variants.find((variant) => variant.stocks > 0) ?? variants[0];
        return firstInStock?.options ?? {};
    });

    const selectedVariant = isMultiVariant
        ? (variants.find((variant) =>
              matchesOptions(variant, selectedOptions),
          ) ?? null)
        : null;
    // Only multi-variant products store a variant on the cart line; plain
    // products use their single default variant's price and stock.
    const lineVariant = isMultiVariant ? selectedVariant : null;

    const inOrder = useProductInOrder(
        product.id,
        isMultiVariant ? (selectedVariant?.id ?? "") : undefined,
    );
    const [qty, setQty] = useState(1);

    const price = isMultiVariant
        ? (selectedVariant?.price ?? product.price)
        : Number(product.price);
    const stocks = isMultiVariant
        ? (selectedVariant?.stocks ?? 0)
        : product.stocks;
    const soldOut = stocks <= 0;
    const remaining = Math.max(0, stocks - inOrder);
    const maxedOut = !soldOut && remaining === 0;
    const safeQty = Math.min(Math.max(1, qty), Math.max(1, remaining));

    const variantLabel =
        lineVariant && lineVariant.label !== "Default"
            ? lineVariant.label
            : null;
    const displayName = variantLabel
        ? `${product.name} · ${variantLabel}`
        : product.name;

    const isOptionSelectable = (name: string, value: string) => {
        const next = { ...selectedOptions, [name]: value };
        return variants.some(
            (variant) => variant.stocks > 0 && matchesOptions(variant, next),
        );
    };

    const handleAdd = () => {
        if (isMultiVariant && !selectedVariant) return;
        addToOrder(product, safeQty, lineVariant);
        toast.success(`${displayName} added to your order`, {
            id: `order-add-${product.id}-${lineVariant?.id ?? ""}`,
            description: `${inOrder + safeQty} ${inOrder + safeQty === 1 ? "item" : "items"} in your order`,
        });
        setQty(1);
    };

    return (
        <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-4xl font-semibold tabular-nums tracking-tight">
                    <MoneyText value={price} />
                </p>
                <ProductStockStatus stocks={stocks} />
            </div>

            {isMultiVariant && optionGroups.length > 0 && (
                <div className="flex flex-col gap-2">
                    {optionGroups.map(({ name, values }) => (
                        <fieldset key={name} className="flex flex-col gap-2">
                            <legend className="text-sm font-medium">
                                {name}
                                {selectedOptions[name] && (
                                    <span className="ml-1 font-normal text-muted-foreground">
                                        · {selectedOptions[name]}
                                    </span>
                                )}
                            </legend>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {values.map((value) => {
                                    const selected =
                                        selectedOptions[name] === value;
                                    const selectable = isOptionSelectable(
                                        name,
                                        value,
                                    );
                                    return (
                                        <Button
                                            key={value}
                                            type="button"
                                            size="sm"
                                            variant={
                                                selected ? "default" : "outline"
                                            }
                                            disabled={!selectable}
                                            aria-pressed={selected}
                                            onClick={() =>
                                                setSelectedOptions(
                                                    (current) => ({
                                                        ...current,
                                                        [name]: value,
                                                    }),
                                                )
                                            }
                                            className={cn(
                                                "min-w-12",
                                                !selectable &&
                                                    "line-through opacity-60",
                                            )}
                                        >
                                            {value}
                                        </Button>
                                    );
                                })}
                            </div>
                        </fieldset>
                    ))}
                    {!selectedVariant && (
                        <p className="text-sm text-muted-foreground">
                            This combination is not available.
                        </p>
                    )}
                </div>
            )}
            <Card className="flex flex-col gap-4 border p-4">
                {!soldOut && !maxedOut && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium">Quantity</p>
                            <p className="text-xs text-muted-foreground">
                                {inOrder > 0
                                    ? `${inOrder} already in your order`
                                    : `${remaining} available`}
                            </p>
                        </div>
                        <ButtonGroup>
                            <Button
                                size="icon-xl"
                                variant="outline"
                                aria-label="Decrease quantity"
                                disabled={safeQty <= 1}
                                onClick={() => setQty(safeQty - 1)}
                            >
                                <Minus size={16} aria-hidden />
                            </Button>
                            <ButtonGroupText
                                className="min-w-12 justify-center px-4 text-base font-semibold tabular-nums"
                                aria-live="polite"
                            >
                                {safeQty}
                            </ButtonGroupText>
                            <Button
                                size="icon-xl"
                                variant="outline"
                                aria-label="Increase quantity"
                                disabled={safeQty >= remaining}
                                onClick={() => setQty(safeQty + 1)}
                            >
                                <Plus size={16} aria-hidden />
                            </Button>
                        </ButtonGroup>
                    </div>
                )}

                {maxedOut && (
                    <p className="text-sm text-muted-foreground">
                        You already have all {stocks} available in your order.
                    </p>
                )}

                <Button
                    type="button"
                    size="2xl"
                    className="w-full"
                    disabled={soldOut || maxedOut}
                    onClick={handleAdd}
                >
                    {soldOut ? (
                        "Sold out"
                    ) : maxedOut ? (
                        <>
                            <Check className="size-4" aria-hidden />
                            Maximum in your order
                        </>
                    ) : (
                        <>
                            <ShoppingCart className="size-4" aria-hidden />
                            Add to order ·{" "}
                            <MoneyText value={lineAmount(price, safeQty)} />
                        </>
                    )}
                </Button>

                <AskOnMessengerLink
                    label={
                        soldOut
                            ? "Ask when it's back in stock"
                            : "Ask about this product"
                    }
                    variant={soldOut ? "default" : "outline"}
                    className="w-full"
                    message={() => {
                        const url = `${window.location.origin}/products/${product.slug}`;
                        return soldOut
                            ? buildBackInStockQuestion(displayName, url)
                            : buildProductQuestion(displayName, url);
                    }}
                />

                <p className="text-center text-xs text-muted-foreground">
                    No online payment. Confirm payment and delivery with us on
                    Messenger.
                </p>
            </Card>
        </>
    );
}
