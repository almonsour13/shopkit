"use client";

import PosCartLineItem from "@/features/admin/orders/components/pos/pos-cart-line-item";
import PosClearDialog from "@/features/admin/orders/components/pos/pos-clear-dialog";
import PosConfirmSaleDialog from "@/features/admin/orders/components/pos/pos-confirm-sale-dialog";
import PosOrderDetails from "@/features/admin/orders/components/pos/pos-order-details";
import PosPayment from "@/features/admin/orders/components/pos/pos-payment";
import type { PosCartLine } from "@/features/admin/orders/lib/pos-cart";
import {
    canCompleteWithCash,
    evaluateCash,
} from "@/features/admin/orders/lib/pos-payment";
import { MoneyText } from "@/shared/components/money-text";
import { StatusPanel } from "@/shared/components/status-panel";
import { Button } from "@/shared/components/ui/button";
import { CardContent, CardFooter } from "@/shared/components/ui/card";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";

export type PosCartPanelProps = {
    lines: PosCartLine[];
    count: number;
    total: number;
    customerName: string;
    note: string;
    cashReceived: string; // new: optional cash calculator input
    isPending: boolean;
    errorMessage?: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onCashReceivedChange: (value: string) => void;
    onQuantityChange: (productId: string, quantity: number) => void;
    onClear: () => void;
    onComplete: () => void;
};

export default function PosCartPanel({
    lines,
    count,
    total,
    customerName,
    note,
    cashReceived,
    isPending,
    errorMessage,
    onCustomerNameChange,
    onNoteChange,
    onCashReceivedChange,
    onQuantityChange,
    onClear,
    onComplete,
}: PosCartPanelProps) {
    const [confirmingClear, setConfirmingClear] = useState(false);
    const [confirmingSale, setConfirmingSale] = useState(false); // new: review step before the sale is recorded
    const empty = lines.length === 0;

    const cash = evaluateCash(total, cashReceived);
    // cash is optional, but a typed amount that doesn't cover the total blocks the sale
    const canComplete = !empty && !isPending && canCompleteWithCash(cash);

    return (
        <>
            {!empty && (
                <div className="flex shrink-0 items-center justify-between border-b px-4 py-2">
                    {/* units, to match the footer; lines are visible in the list */}
                    <p className="text-sm text-muted-foreground tabular-nums">
                        {count} {count === 1 ? "item" : "items"}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setConfirmingClear(true)}
                    >
                        <Trash2 aria-hidden />
                        Clear
                    </Button>
                </div>
            )}
            <CardContent className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto p-0">
                {empty ? (
                    <StatusPanel
                        icon={ShoppingCart}
                        title="Your order is empty"
                        description="Tap a product, or type a SKU and press Enter, to start a sale."
                        variant="plain"
                        className="min-h-48 flex-1 justify-center p-6"
                    />
                ) : (
                    <>
                        <ul className="divide-y">
                            {lines.map((line) => (
                                <PosCartLineItem
                                    key={line.product.id}
                                    line={line}
                                    onQuantityChange={onQuantityChange}
                                />
                            ))}
                        </ul>
                        <PosOrderDetails
                            customerName={customerName}
                            note={note}
                            onCustomerNameChange={onCustomerNameChange}
                            onNoteChange={onNoteChange}
                        />
                    </>
                )}
            </CardContent>
            <CardFooter className="flex shrink-0 flex-col gap-3 border-t bg-muted/30 p-4">
                {!empty && (
                    <PosPayment
                        total={total}
                        cashReceived={cashReceived}
                        evaluation={cash}
                        onCashReceivedChange={onCashReceivedChange}
                    />
                )}
                {/* shown here only while the review dialog is closed; the dialog shows its own copy */}
                {errorMessage && !confirmingSale && (
                    <p role="alert" className="w-full text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}
                <div className="flex w-full items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Total
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {count} {count === 1 ? "item" : "items"}
                        </p>
                    </div>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={total} />
                    </p>
                </div>
                <Button
                    type="button"
                    className="w-full"
                    size="2xl"
                    disabled={!canComplete}
                    // opens the review dialog; the sale is only recorded from there
                    onClick={() => setConfirmingSale(true)}
                >
                    Complete sale
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                    Record the sale after payment is received in store.
                </p>
            </CardFooter>
            <PosConfirmSaleDialog
                open={confirmingSale}
                lines={lines}
                count={count}
                total={total}
                customerName={customerName}
                note={note}
                cash={cash}
                isPending={isPending}
                errorMessage={errorMessage}
                onOpenChange={setConfirmingSale}
                onConfirm={onComplete}
            />
            <PosClearDialog
                open={confirmingClear}
                itemCount={count}
                onOpenChange={setConfirmingClear}
                onConfirm={onClear}
            />
        </>
    );
}
