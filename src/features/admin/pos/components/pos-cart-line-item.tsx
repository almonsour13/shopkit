"use client";

import OrderLineItem from "@/features/admin/orders/components/shared/order-line-item";
import {
    lineTotal,
    maxLineQuantity,
    posLineKey,
    type PosCartLine,
} from "@/features/admin/pos/lib/pos-cart";

type PosCartLineItemProps = {
    line: PosCartLine;
    onQuantityChange: (lineKey: string, quantity: number) => void;
};

export default function PosCartLineItem({
    line,
    onQuantityChange,
}: PosCartLineItemProps) {
    const { product, quantity } = line;
    const key = posLineKey(line);
    const max = maxLineQuantity(product);
    const atMax = quantity >= max;
    const lowStock = product.stocks <= product.lowStockAt;

    return (
        <OrderLineItem
            name={product.name}
            sku={product.sku}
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
            onQuantityChange={(next) => onQuantityChange(key, next)}
            onRemove={() => onQuantityChange(key, 0)}
        />
    );
}
