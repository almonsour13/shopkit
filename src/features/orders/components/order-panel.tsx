"use client";

import { MessengerCheckout } from "@/features/orders/components/messenger-checkout";
import { Button } from "@/shared/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/shared/components/ui/button-group";
import { Card } from "@/shared/components/ui/card";
import { useOrderSummary } from "@/features/orders/hooks/use-order-summary";
import { formatPrice } from "@/shared/lib/format";
import { imageSrc } from "@/shared/lib/image";
import { cn } from "@/shared/lib/utils";
import { useOrderStore } from "@/features/orders/store/use-order.store";
import { ImageIcon, Minus, Plus, ShoppingCart, X } from "lucide-react";
import Link from "next/link";

type Props = {
    className?: string;
    onNavigate?: () => void;
};

export default function OrderPanel({ className, onNavigate }: Props) {
    const setQuantity = useOrderStore((s) => s.setQuantity);
    const clearOrder = useOrderStore((s) => s.clear);
    const { lines, itemCount, total } = useOrderSummary();
    const empty = lines.length === 0;

    return (
        <Card className={cn("h-full min-h-0 gap-0 p-0", className)}>
            {!empty && (
                <div className="flex shrink-0 items-center justify-between border-b p-4 py-2">
                    <h2 className="font-medium">
                        <span className="text-sm font-normal text-muted-foreground">
                            {lines.length}{" "}
                            {lines.length === 1 ? "item" : "items"}
                        </span>
                    </h2>
                    <button
                        type="button"
                        className="text-sm text-destructive"
                        onClick={() => {
                            if (window.confirm("Clear the whole order?"))
                                clearOrder();
                        }}
                    >
                        Clear
                    </button>
                </div>
            )}

            {lines.length > 0 ? (
                <ul className="min-h-0 flex-1 divide-y py-4 overflow-y-auto">
                    {lines.map(({ product, quantity }) => {
                        const src = imageSrc(product.images?.[0]);
                        const unitPrice = Number(product.price);
                        const href = `/products/${product.slug ?? product.id}`;

                        return (
                            <li
                                key={product.id}
                                className="flex flex-row gap-4 p-4 first:pt-0 last:pb-0"
                            >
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
                                            alt={product.name}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <ImageIcon
                                            className="text-muted-foreground"
                                            aria-hidden
                                        />
                                    )}
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col gap-2">
                                    <div className="flex items-start gap-2">
                                        <div className="flex-1 min-w-0 flex flex-col gap-0">
                                            {product.category && (
                                                <span className="text-xs tracking-wide text-muted-foreground">
                                                    {product.category.name}
                                                </span>
                                            )}
                                            <Link
                                                href={href}
                                                onClick={onNavigate}
                                                className="line-clamp-1 text-lg font-medium hover:underline"
                                            >
                                                {product.name}
                                            </Link>
                                            <span className="text-base text-muted-foreground">
                                                {formatPrice(product.price)}
                                            </span>
                                        </div>
                                        <button
                                            aria-label={`Remove ${product.name}`}
                                            onClick={() =>
                                                setQuantity(product.id, 0)
                                            }
                                        >
                                            <X className="size-5 text-destructive" />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between">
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
                                                <Minus className="size-4" />
                                            </Button>
                                            <ButtonGroupText>
                                                {quantity}
                                            </ButtonGroupText>
                                            <Button
                                                size="icon"
                                                variant="outline"
                                                aria-label={`Add one ${product.name}`}
                                                disabled={
                                                    quantity >= product.stocks
                                                }
                                                onClick={() =>
                                                    setQuantity(
                                                        product.id,
                                                        quantity + 1,
                                                    )
                                                }
                                            >
                                                <Plus className="size-4" />
                                            </Button>
                                        </ButtonGroup>
                                        <span className="text-base font-semibold tabular-nums">
                                            {formatPrice(
                                                product.price * quantity,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="flex min-h-40 flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
                    <ShoppingCart className="size-8" aria-hidden="true" />
                    <p className="text-sm">Add a product to start the order.</p>
                </div>
            )}

            <div className="flex flex-col gap-4 border-t p-4">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-xs text-muted-foreground">
                            {lines.length}{" "}
                            {lines.length === 1 ? "item" : "items"}
                        </p>
                    </div>
                    <p className="text-2xl font-bold tabular-nums">
                        {formatPrice(total)}
                    </p>
                </div>
                <MessengerCheckout disabled={lines.length === 0} />
                <p className="text-center text-xs text-muted-foreground">
                    No online payment. Confirm payment and delivery with us on
                    Messenger.
                </p>
            </div>
        </Card>
    );
}
