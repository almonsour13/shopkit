"use client";

import {
    lineTotal,
    maxLineQuantity,
    type PosCartLine,
} from "@/features/admin/orders/lib/pos-cart";
import { Image } from "@/shared/components/image";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup } from "@/shared/components/ui/button-group";
import { Input } from "@/shared/components/ui/input";
import { imageSrc } from "@/shared/lib/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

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
    const atMax = quantity >= maxLineQuantity(product);
    const lowStock = product.stocks <= product.lowStockAt;

    // New: the quantity can be typed (handy for 12 of the same item). While
    // typing, the text is kept locally and applied when the field loses focus
    // or Enter is pressed. A blank or zero entry is ignored; the trash button
    // removes a line.
    const [draft, setDraft] = useState<string | null>(null);
    const commitDraft = () => {
        const next = Number(draft);
        if (draft !== null && Number.isInteger(next) && next >= 1) {
            onQuantityChange(product.id, next);
        }
        setDraft(null);
    };

    return (
        <li className="flex gap-3 p-4">
            <div className="relative flex aspect-square size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
                <Image
                    src={source}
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
                        <Input
                            inputMode="numeric"
                            aria-label={`Quantity of ${product.name}`}
                            className="w-12 rounded-none px-1 text-center tabular-nums"
                            value={draft ?? String(quantity)}
                            onFocus={(event) => event.target.select()}
                            onChange={(event) =>
                                setDraft(event.target.value.replace(/\D/g, "").slice(0, 2))
                            }
                            onBlur={commitDraft}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") event.currentTarget.blur();
                                if (event.key === "Escape") setDraft(null);
                            }}
                        />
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
                        <MoneyText value={lineTotal(product, quantity)} />
                    </span>
                </div>
                {(atMax || lowStock) && (
                    <p className="text-xs text-secondary-foreground">
                        {atMax
                            ? `All ${product.stocks} in stock are in this order`
                            : `Only ${product.stocks} left in stock`}
                    </p>
                )}
            </div>
        </li>
    );
}
