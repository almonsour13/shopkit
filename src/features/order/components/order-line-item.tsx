"use client";

import type { OrderLine } from "@/features/order/store/order-store";
import {
    orderLineKey,
    orderLinePrice,
    orderLineStock,
} from "@/features/order/store/order-store";
import { Image } from "@/shared/components/image";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { imageSrc } from "@/shared/lib/image";
import { lineAmount } from "@/shared/lib/money";
import { Minus, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

type OrderLineItemProps = {
    line: OrderLine;
    onQuantityChange: (lineKey: string, quantity: number) => void;
    onNavigate?: () => void;
};

export default function OrderLineItem({
    line,
    onQuantityChange,
    onNavigate,
}: OrderLineItemProps) {
    const { product, variant, quantity } = line;
    const key = orderLineKey(line);
    const src = imageSrc(variant?.imageUrl ?? product.images?.[0]);
    const href = `/products/${product.slug ?? product.id}`;
    const price = orderLinePrice(line);
    const stock = orderLineStock(line);
    const atMax = quantity >= stock;
    const variantLabel =
        variant && variant.label !== "Default" ? variant.label : null;
    const name = variantLabel ? `${product.name} (${variantLabel})` : product.name;

    return (
        <li className="flex gap-4  p-4">
            <Link
                href={href}
                onClick={onNavigate}
                aria-label={`View ${product.name}`}
                className="relative flex aspect-square size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted"
            >
                <Image
                    src={src}
                    alt=""
                    fill
                    sizes="64px"
                    className="h-full w-full object-cover"
                />
            </Link>

            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        {product.category && (
                            <p className="truncate text-xs uppercase tracking-wide text-muted-foreground">
                                {product.category.name}
                            </p>
                        )}
                        <Link
                            href={href}
                            onClick={onNavigate}
                            className="line-clamp-2 font-medium leading-snug hover:underline"
                        >
                            {product.name}
                        </Link>
                        {variantLabel && (
                            <p className="text-sm text-muted-foreground">
                                {variantLabel}
                            </p>
                        )}
                        <p className="text-sm tabular-nums text-muted-foreground">
                            <MoneyText value={price} /> each
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-mr-2 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Remove ${name}`}
                        onClick={() => onQuantityChange(key, 0)}
                    >
                        <Trash2 className="size-4" aria-hidden />
                    </Button>
                </div>

                <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3">
                        <ButtonGroup>
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label={`Remove one ${name}`}
                                onClick={() =>
                                    onQuantityChange(key, quantity - 1)
                                }
                            >
                                <Minus className="size-4" aria-hidden />
                            </Button>
                            {/* Announce updated quantities to assistive technology. */}
                            <ButtonGroupText
                                role="status"
                                aria-atomic="true"
                                className="min-w-10 justify-center tabular-nums"
                            >
                                {quantity}
                            </ButtonGroupText>
                            <Button
                                size="icon"
                                variant="outline"
                                aria-label={`Add one ${name}`}
                                disabled={atMax}
                                onClick={() =>
                                    onQuantityChange(key, quantity + 1)
                                }
                            >
                                <Plus className="size-4" aria-hidden />
                            </Button>
                        </ButtonGroup>
                        <span className="text-lg font-semibold tabular-nums">
                            <MoneyText value={lineAmount(price, quantity)} />
                        </span>
                    </div>
                    {atMax && (
                        <p className="text-xs text-secondary-foreground">
                            Maximum available in stock
                        </p>
                    )}
                </div>
            </div>
        </li>
    );
}
