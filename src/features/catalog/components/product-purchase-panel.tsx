"use client";

import { useOrderStore, useOrderSummary } from "@/features/order";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/shared/components/ui/button-group";
import { LOW_STOCK_THRESHOLD } from "@/features/catalog/constants";
import { Product } from "@/shared/types";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type ProductPurchasePanelProps = {
    product: Product;
};

export default function ProductPurchasePanel({ product }: ProductPurchasePanelProps) {
    const addToOrder = useOrderStore((state) => state.add);
    const { lines } = useOrderSummary();
    const [qty, setQty] = useState(1);

    const price = Number(product.price);
    const inOrder = lines.find((line) => line.product.id === product.id)?.quantity ?? 0;
    const soldOut = product.stocks <= 0;
    const remaining = Math.max(0, product.stocks - inOrder);
    const maxedOut = !soldOut && remaining === 0;
    const lowStock = !soldOut && product.stocks <= LOW_STOCK_THRESHOLD;
    const safeQty = Math.min(Math.max(1, qty), Math.max(1, remaining));

    const stock = soldOut
        ? {
              label: "Out of stock",
              dot: "bg-destructive",
              text: "text-destructive",
              pill: "bg-destructive/10",
          }
        : lowStock
          ? {
                label: `Only ${product.stocks} left`,
                dot: "bg-secondary",
                text: "text-secondary-foreground",
                pill: "bg-secondary/40",
            }
          : {
                label: "In stock",
                dot: "bg-primary",
                text: "text-primary",
                pill: "bg-primary/10",
            };

    const handleAdd = () => {
        addToOrder(product, safeQty);
        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
            description: `${inOrder + safeQty} in your order`,
        });
        setQty(1);
    };

    return (
        <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-4xl font-semibold tabular-nums tracking-tight">
                    <MoneyText value={price} />
                </p>
                <span
                    className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
                        stock.text,
                        stock.pill,
                    )}
                >
                    <span className={cn("size-2 rounded-full", stock.dot)} aria-hidden />
                    {stock.label}
                </span>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4 sm:p-5">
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
                        You already have all {product.stocks} available in your order.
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
                            Add to order · <MoneyText value={price * safeQty} />
                        </>
                    )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                    No online payment. Confirm payment and delivery with us on Messenger.
                </p>
            </div>
        </>
    );
}
