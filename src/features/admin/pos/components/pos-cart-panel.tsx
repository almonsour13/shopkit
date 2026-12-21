"use client";

import type { PaymentMethod } from "@/features/admin/orders/constants";
import PosCartLineItem from "@/features/admin/pos/components/pos-cart-line-item";
import PosClearDialog from "@/features/admin/pos/components/pos-clear-dialog";
import PosConfirmSaleDialog from "@/features/admin/pos/components/pos-confirm-sale-dialog";
import PosOrderDetails from "@/features/admin/pos/components/pos-order-details";
import PosPayment from "@/features/admin/pos/components/pos-payment";
import {
    posLineKey,
    type PosCartLine,
} from "@/features/admin/pos/lib/pos-cart";
import {
    canCompleteWithCash,
    evaluateCash,
} from "@/features/admin/pos/lib/pos-payment";
import { EmptyState } from "@/shared/components/empty-state";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import { CardContent, CardFooter } from "@/shared/components/ui/card";
import { Trash2 } from "lucide-react";
import { useState } from "react";

export type PosCartPanelProps = {
    lines: PosCartLine[];
    count: number;
    total: number;
    customerName: string;
    note: string;
    paymentMethod: PaymentMethod;
    cashReceived: string;
    isPending: boolean;
    errorMessage?: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onPaymentMethodChange: (method: PaymentMethod) => void;
    onCashReceivedChange: (value: string) => void;
    onQuantityChange: (lineKey: string, quantity: number) => void;
    onClear: () => void;
    onComplete: () => void;
};

export default function PosCartPanel({
    lines,
    count,
    total,
    customerName,
    note,
    paymentMethod,
    cashReceived,
    isPending,
    errorMessage,
    onCustomerNameChange,
    onNoteChange,
    onPaymentMethodChange,
    onCashReceivedChange,
    onQuantityChange,
    onClear,
    onComplete,
}: PosCartPanelProps) {
    const [confirmingClear, setConfirmingClear] = useState(false);
    const [confirmingSale, setConfirmingSale] = useState(false); // new: review step before the sale is recorded
    const empty = lines.length === 0;

    // only cash has an amount to check; other methods never block the sale
    const cash = evaluateCash(
        total,
        paymentMethod === "CASH" ? cashReceived : "",
    );
    // cash is optional, but a typed amount that doesn't cover the total blocks the sale
    const canComplete = !empty && !isPending && canCompleteWithCash(cash);

    const handleComplete = async () => {
        await onComplete();
        setConfirmingSale(false);
    };

    return (
        <>
            {!empty && (
                <div className="flex shrink-0 items-center justify-between gap-2 border-b px-4 py-1.5">
                    <p className="text-xs font-medium text-muted-foreground tabular-nums">
                        {lines.length}{" "}
                        {lines.length === 1 ? "product" : "products"} · {count}{" "}
                        {count === 1 ? "unit" : "units"}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="-mr-2 text-destructive hover:text-destructive"
                        onClick={() => setConfirmingClear(true)}
                    >
                        <Trash2 aria-hidden />
                        Clear
                    </Button>
                </div>
            )}
            <CardContent className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto p-0">
                {empty ? (
                    <EmptyState
                        title="Your order is empty"
                        description="Tap a product, or type a SKU and press Enter, to start a sale."
                        className="min-h-48 flex-1 justify-center border-0 p-6"
                    />
                ) : (
                    <ul className="divide-y">
                        {lines.map((line) => (
                            <PosCartLineItem
                                key={posLineKey(line)}
                                line={line}
                                onQuantityChange={onQuantityChange}
                            />
                        ))}
                    </ul>
                )}
            </CardContent>
            <CardFooter className="flex shrink-0 flex-col gap-3 border-t bg-muted/30 p-4">
                {!empty && (
                    <PosOrderDetails
                        customerName={customerName}
                        note={note}
                        onCustomerNameChange={onCustomerNameChange}
                        onNoteChange={onNoteChange}
                    />
                )}
                {/* Total first, then the cash calculator that works from it. */}
                <div className="flex w-full items-baseline justify-between gap-4">
                    <p className="text-sm font-medium text-muted-foreground">
                        Total
                    </p>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={total} />
                    </p>
                </div>
                {!empty && (
                    <PosPayment
                        total={total}
                        paymentMethod={paymentMethod}
                        cashReceived={cashReceived}
                        evaluation={cash}
                        onPaymentMethodChange={onPaymentMethodChange}
                        onCashReceivedChange={onCashReceivedChange}
                    />
                )}
                {/* shown here only while the review dialog is closed; the dialog shows its own copy */}
                {errorMessage && !confirmingSale && (
                    <p role="alert" className="w-full text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}
                <Button
                    type="button"
                    className="w-full"
                    size="xl"
                    disabled={!canComplete}
                    // opens the review dialog; the sale is only recorded from there
                    onClick={() => setConfirmingSale(true)}
                >
                    Complete sale
                </Button>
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
                onConfirm={handleComplete}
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
