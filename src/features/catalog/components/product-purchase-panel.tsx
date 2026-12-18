"use client";

import ProductStockStatus from "@/features/catalog/components/product-stock-status";
import { useOrderStore, useProductInOrder } from "@/features/order";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import { lineAmount } from "@/shared/lib/money";
import { Product } from "@/shared/types";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type ProductPurchasePanelProps = {
    product: Product;
};

export default function ProductPurchasePanel({
    product,
}: ProductPurchasePanelProps) {
    const addToOrder = useOrderStore((state) => state.add);
    const inOrder = useProductInOrder(product.id); // this product only, not the whole order
    const [qty, setQty] = useState(1);

    const price = Number(product.price);
    const soldOut = product.stocks <= 0;
    const remaining = Math.max(0, product.stocks - inOrder);
    const maxedOut = !soldOut && remaining === 0;
    const safeQty = Math.min(Math.max(1, qty), Math.max(1, remaining));

    const handleAdd = () => {
        addToOrder(product, safeQty);
        toast.success(`${product.name} added to your order`, {
            id: `order-add-${product.id}`,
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
                <ProductStockStatus stocks={product.stocks} />
            </div>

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
                        You already have all {product.stocks} available in your
                        order.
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
                            Add to order · <MoneyText value={lineAmount(price, safeQty)} />
                        </>
                    )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                    No online payment. Confirm payment and delivery with us on
                    Messenger.
                </p>
            </Card>
        </>
    );
}
