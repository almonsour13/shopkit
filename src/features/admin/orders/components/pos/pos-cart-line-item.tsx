"use client";

import type { PosCartLine } from "@/features/admin/orders/hooks/use-pos-cart";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { imageSrc } from "@/shared/lib/image";
import { ImageIcon, Minus, Plus, Trash2 } from "lucide-react";

type PosCartLineItemProps = {
    line: PosCartLine;
    onQuantityChange: (productId: string, quantity: number) => void;
};

export default function PosCartLineItem({
    line,
    onQuantityChange,
}: PosCartLineItemProps) {
    const { product, quantity } = line;
    const source = imageSrc(product.images?.[0]);
    const atMax = quantity >= Math.min(product.stocks, 99);

    return (
        <li className="flex gap-4 border-b p-4">
            <div className="flex aspect-square size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                {source ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={source}
                        alt=""
                        className="size-full object-cover"
                    />
                ) : (
                    <ImageIcon className="text-muted-foreground" aria-hidden />
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-1">
                        {product.category && (
                            <p className="truncate text-xs uppercase tracking-wide text-muted-foreground">
                                {product.category.name}
                            </p>
                        )}
                        <p className="line-clamp-2 font-medium leading-snug">
                            {product.name}
                        </p>
                        <p className="text-sm tabular-nums text-muted-foreground">
                            <MoneyText value={product.price} /> each
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="-mr-2 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => onQuantityChange(product.id, 0)}
                    >
                        <Trash2 aria-hidden />
                    </Button>
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3">
                        <ButtonGroup>
                            <Button
                                type="button"
                                size="icon"
                                variant="outline"
                                aria-label={`Remove one ${product.name}`}
                                onClick={() =>
                                    onQuantityChange(product.id, quantity - 1)
                                }
                            >
                                <Minus aria-hidden />
                            </Button>
                            <ButtonGroupText className="min-w-10 justify-center tabular-nums">
                                {quantity}
                            </ButtonGroupText>
                            <Button
                                type="button"
                                size="icon"
                                variant="outline"
                                aria-label={`Add one ${product.name}`}
                                disabled={atMax}
                                onClick={() =>
                                    onQuantityChange(product.id, quantity + 1)
                                }
                            >
                                <Plus aria-hidden />
                            </Button>
                        </ButtonGroup>
                        <span className="text-base font-semibold tabular-nums">
                            <MoneyText value={product.price * quantity} />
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
