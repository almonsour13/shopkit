// order-panel.tsx
"use client";

import { CheckoutDialog } from "@/features/order/components/checkout-dialog";
import { useOrderSummary } from "@/features/order/hooks/use-order-summary";
import { useOrderStore } from "@/features/order/store/order-store";
import { Button } from "@/shared/components/ui/button";
import {
    ButtonGroup,
    ButtonGroupText,
} from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import { MoneyText } from "@/shared/components/money-text";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { ImageIcon, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";

type OrderPanelProps = {
    className?: string;
    onNavigate?: () => void;
};

export default function OrderPanel({ className, onNavigate }: OrderPanelProps) {
    const setQuantity = useOrderStore((s) => s.setQuantity);
    const clearOrder = useOrderStore((s) => s.clear);
    const { lines, total } = useOrderSummary();
    const empty = lines.length === 0;

    return (
        <Card className={cn("h-full min-h-0 gap-0 p-0", className)}>
            {!empty && (
                <div className="flex shrink-0 items-center justify-between border-b px-4 py-2">
                    <p className="text-sm text-muted-foreground tabular-nums">
                        {lines.length} {lines.length === 1 ? "item" : "items"}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        onClick={() => {
                            if (window.confirm("Clear the whole order?"))
                                clearOrder();
                        }}
                    >
                        <Trash2 className="size-4" aria-hidden />
                        Clear
                    </Button>
                </div>
            )}

            {!empty ? (
                <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
                    {lines.map(({ product, quantity }) => {
                        const src = imageSrc(product.images?.[0]);
                        const href = `/products/${product.slug ?? product.id}`;
                        const price = Number(product.price);
                        const atMax = quantity >= product.stocks;

                        return (
                            <li key={product.id} className="flex gap-4 p-4">
                                <Link
                                    href={href}
                                    onClick={onNavigate}
                                    aria-label={`View ${product.name}`}
                                    className="flex aspect-square w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted"
                                >
                                    {src ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={src}
                                            alt=""
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon
                                            className="text-muted-foreground"
                                            aria-hidden
                                        />
                                    )}
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                                    <div className="flex items-start gap-2">
                                        <div className="min-w-0 flex-1 space-y-0.5">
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
                                            <p className="text-sm tabular-nums text-muted-foreground">
                                                <MoneyText value={price} /> each
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="-mr-2 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                                            aria-label={`Remove ${product.name}`}
                                            onClick={() =>
                                                setQuantity(product.id, 0)
                                            }
                                        >
                                            <Trash2
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </Button>
                                    </div>

                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <ButtonGroup>
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    aria-label={`Remove one ${product.name}`}
                                                    onClick={() =>
                                                        setQuantity(
                                                            product.id,
                                                            quantity - 1,
                                                        )
                                                    }
                                                >
                                                    <Minus
                                                        className="size-4"
                                                        aria-hidden
                                                    />
                                                </Button>
                                                <ButtonGroupText className="min-w-10 justify-center tabular-nums">
                                                    {quantity}
                                                </ButtonGroupText>
                                                <Button
                                                    size="icon"
                                                    variant="outline"
                                                    aria-label={`Add one ${product.name}`}
                                                    disabled={atMax}
                                                    onClick={() =>
                                                        setQuantity(
                                                            product.id,
                                                            quantity + 1,
                                                        )
                                                    }
                                                >
                                                    <Plus
                                                        className="size-4"
                                                        aria-hidden
                                                    />
                                                </Button>
                                            </ButtonGroup>
                                            <span className="text-lg font-semibold tabular-nums">
                                                <MoneyText value={price * quantity} />
                                            </span>
                                        </div>
                                        {atMax && (
                                            <p className="text-xs text-amber-600 dark:text-amber-500">
                                                Max available in stock
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="flex min-h-56 flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                    <span className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <ShoppingCart className="size-6" aria-hidden />
                    </span>
                    <div className="space-y-1">
                        <p className="font-medium">Your order is empty</p>
                        <p className="text-sm text-muted-foreground">
                            Add a product to start the order.
                        </p>
                    </div>
                </div>
            )}

            {!empty && (
                <div className="flex shrink-0 flex-col gap-4 border-t bg-muted/30 p-4">
                    <div className="flex items-end justify-between gap-4">
                        <div className="space-y-0.5">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Total
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {lines.length}{" "}
                                {lines.length === 1 ? "item" : "items"}
                            </p>
                        </div>
                        <p className="text-3xl font-semibold tabular-nums tracking-tight">
                            <MoneyText value={total} />
                        </p>
                    </div>
                    <CheckoutDialog disabled={empty} />
                    <p className="text-center text-xs text-muted-foreground">
                        No online payment. Confirm payment and delivery with us
                        on Messenger.
                    </p>
                </div>
            )}
        </Card>
    );
}
