"use client";

import OrderLineItem from "@/features/admin/orders/components/shared/order-line-item";
import {
    lineTotal,
    maxLineQuantity,
    type PosCartLine,
} from "@/features/admin/orders/lib/pos-cart";

type PosCartLineItemProps = {
    line: PosCartLine;
    onQuantityChange: (productId: string, quantity: number) => void;
};

export default function PosCartLineItem({
    line,
    onQuantityChange,
}: PosCartLineItemProps) {
    const { product, quantity } = line;
    const max = maxLineQuantity(product);
    const atMax = quantity >= max;
    const lowStock = product.stocks <= product.lowStockAt;

    return (
        <OrderLineItem
            name={product.name}
            imageUrl={product.images?.[0] ?? null}
            unitPrice={Number(product.price)}
            quantity={quantity}
            max={max}
            lineTotal={lineTotal(product, quantity)}
            hint={
                atMax || lowStock ? (
                    <p className="text-xs text-secondary-foreground">
                        {atMax
                            ? `All ${product.stocks} in stock are in this order`
                            : `Only ${product.stocks} left in stock`}
                    </p>
                ) : null
            }
            onQuantityChange={(next) => onQuantityChange(product.id, next)}
            onRemove={() => onQuantityChange(product.id, 0)}
        />
    );
}
