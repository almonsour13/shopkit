// order-panel.tsx
"use client";

import CheckoutDialog from "@/features/order/components/checkout-dialog";
import OrderLineItem from "@/features/order/components/order-line-item";
import { useOrderSummary } from "@/features/order/hooks/use-order-summary";
import { useOrderStore } from "@/features/order/store/order-store";
import { MoneyText } from "@/shared/components/money-text";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/utils";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";

type OrderPanelProps = {
    className?: string;
    onNavigate?: () => void;
};

export default function OrderPanel({ className, onNavigate }: OrderPanelProps) {
    const setQuantity = useOrderStore((s) => s.setQuantity);
    const clearOrder = useOrderStore((s) => s.clear);
    const { lines, itemCount, total } = useOrderSummary();
    const [confirmingClear, setConfirmingClear] = useState(false);
    const empty = lines.length === 0;
    const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

    return (
        // The panel's list and footer provide their own spacing; suppress Card's default gap and padding.
        <Card className={cn("h-full min-h-0 gap-0 p-0", className)}>
            {!empty && (
                <div className="flex shrink-0 items-center justify-between border-b px-4 py-2">
                    <p className="text-sm text-muted-foreground tabular-nums">
                        {itemLabel}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:text-destructive"
                        onClick={() => setConfirmingClear(true)}
                    >
                        <Trash2 className="size-4" aria-hidden />
                        Clear order
                    </Button>
                </div>
            )}

            {!empty ? (
                <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
                    {lines.map(({ product, quantity }) => (
                        <OrderLineItem
                            key={product.id}
                            product={product}
                            quantity={quantity}
                            onQuantityChange={setQuantity}
                            onNavigate={onNavigate}
                        />
                    ))}
                </ul>
            ) : (
                <StatusPanel
                    icon={ShoppingCart}
                    title="Your order is empty"
                    description="Add a product to start the order."
                    variant="plain"
                    className="min-h-64 flex-1 justify-center p-6"
                />
            )}

            <div
                className={cn(
                    "flex shrink-0 flex-col gap-4 border-t bg-muted/30 p-4",
                    empty && "hidden",
                )}
            >
                    <div className="flex items-end justify-between gap-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Total
                        </p>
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

            <Dialog open={confirmingClear} onOpenChange={setConfirmingClear}>
                <DialogContent className="md:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Clear your order?</DialogTitle>
                        <DialogDescription>
                            All {itemLabel} will be removed. This can&apos;t be
                            undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="xl"
                            onClick={() => setConfirmingClear(false)}
                        >
                            Keep items
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            size="xl"
                            onClick={() => {
                                clearOrder();
                                setConfirmingClear(false);
                            }}
                        >
                            Clear order
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </Card>
    );
}
