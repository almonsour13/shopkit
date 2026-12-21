"use client";

import OrderLineItem from "@/features/admin/orders/components/shared/order-line-item";
import {
    orderEditLineTotal,
    type OrderEditLine,
} from "@/features/admin/orders/lib/order-edit";
import { maxLineQuantity } from "@/features/admin/orders/lib/order-lines";
import { MoneyText } from "@/shared/components/money-text";
import { TriangleAlert } from "lucide-react";

type OrderEditLineItemProps = {
    line: OrderEditLine;
    /** Quantity when the order was opened; undefined for a newly added line. */
    originalQuantity?: number;
    disabled: boolean;
    onQuantityChange: (key: string, quantity: number) => void;
    onRemove: (key: string) => void;
};

export default function OrderEditLineItem({
    line,
    originalQuantity,
    disabled,
    onQuantityChange,
    onRemove,
}: OrderEditLineItemProps) {
    const { product } = line;
    const available = Boolean(product && product.status === "ACTIVE");
    const max =
        available && product
            ? Math.max(line.quantity, maxLineQuantity(product))
            : line.quantity;
    const atMax = line.quantity >= max;
    const overStock = Boolean(
        available && product && line.quantity > product.stocks,
    );
    const lowStock = Boolean(
        available && product && product.stocks <= product.lowStockAt,
    );
    const priceChanged = Boolean(
        available &&
            product &&
            Math.round(product.price * 100) !==
                Math.round(line.unitPrice * 100),
    );
    const isNew = originalQuantity === undefined;
    const quantityChanged = !isNew && originalQuantity !== line.quantity;

    const stockHint = !available ? (
        <p className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
            <TriangleAlert className="size-3" aria-hidden />
            No longer available — reduce or remove
        </p>
    ) : overStock ? (
        <p className="text-xs text-secondary-foreground">
            Only {product?.stocks} in stock — reduce or remove
        </p>
    ) : atMax ? (
        <p className="text-xs text-secondary-foreground">
            All {product?.stocks} in stock are in this order
        </p>
    ) : lowStock ? (
        <p className="text-xs text-secondary-foreground">
            Only {product?.stocks} left in stock
        </p>
    ) : null;

    return (
        <OrderLineItem
            name={line.productName}
            variantLabel={line.variantLabel}
            sku={line.productSku}
            imageUrl={line.imageUrl}
            unitPrice={line.unitPrice}
            quantity={line.quantity}
            max={max}
            lineTotal={orderEditLineTotal(line)}
            disabled={disabled}
            priceNote={
                priceChanged && product ? (
                    <p className="text-xs text-muted-foreground">
                        Current price <MoneyText value={product.price} />
                    </p>
                ) : null
            }
            hint={
                isNew || quantityChanged || stockHint ? (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {isNew && (
                            <span className="rounded-sm bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                                New
                            </span>
                        )}
                        {quantityChanged && (
                            <span className="text-xs text-muted-foreground">
                                Was {originalQuantity}
                            </span>
                        )}
                        {stockHint}
                    </div>
                ) : null
            }
            onQuantityChange={(quantity) => onQuantityChange(line.key, quantity)}
            onRemove={() => onRemove(line.key)}
        />
    );
}
