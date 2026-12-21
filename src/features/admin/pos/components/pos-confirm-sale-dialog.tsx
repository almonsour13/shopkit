"use client";

import type { PosCartLine } from "@/features/admin/pos/lib/pos-cart";
import {
    lineTotal,
    posLineKey,
} from "@/features/admin/pos/lib/pos-cart";
import type { CashEvaluation } from "@/features/admin/pos/lib/pos-payment";
import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import type { ReactNode } from "react";

type PosConfirmSaleDialogProps = {
    open: boolean;
    lines: PosCartLine[];
    count: number;
    total: number;
    customerName: string;
    note: string;
    cash: CashEvaluation;
    isPending: boolean;
    errorMessage?: string;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => Promise<void>;
};

function SummaryRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium tabular-nums">{children}</span>
        </div>
    );
}

// New: a last look at the sale before it is recorded. Recording a sale takes
// stock out straight away and can only be undone with a return or a void, so
// the cashier checks the items, total and change here first. Confirm is
// focused, so pressing Enter completes the sale without reaching for the mouse.
export default function PosConfirmSaleDialog({
    open,
    lines,
    count,
    total,
    customerName,
    note,
    cash,
    isPending,
    errorMessage,
    onOpenChange,
    onConfirm,
}: PosConfirmSaleDialogProps) {
    return (
        <Dialog
            open={open}
            // can't be dismissed while the sale is being saved
            onOpenChange={(next) => !isPending && onOpenChange(next)}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Confirm sale</DialogTitle>
                    <DialogDescription>
                        Check the items before recording this sale. {count}{" "}
                        {count === 1 ? "item" : "items"} will be taken out of
                        stock.
                    </DialogDescription>
                </DialogHeader>

                <ul className="max-h-64 divide-y overflow-y-auto rounded-md border">
                    {lines.map((line) => {
                        const { product, quantity } = line;
                        return (
                        <li
                            key={posLineKey(line)}
                            className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                        >
                            <div className="flex min-w-0 flex-col gap-0.5">
                                <span className="line-clamp-2 font-medium leading-snug">
                                    {product.name}
                                </span>
                                <span className="text-xs tabular-nums text-muted-foreground">
                                    {quantity} &times;{" "}
                                    <MoneyText value={product.price} />
                                </span>
                            </div>
                            <span className="shrink-0 font-medium tabular-nums">
                                <MoneyText
                                    value={lineTotal(product, quantity)}
                                />
                            </span>
                        </li>
                        );
                    })}
                </ul>

                <div className="flex flex-col gap-2 rounded-md bg-muted/50 px-4 py-3">
                    {customerName.trim() && (
                        <SummaryRow label="Customer">
                            {customerName.trim()}
                        </SummaryRow>
                    )}
                    {note.trim() && (
                        <div className="flex flex-col gap-0.5 text-sm">
                            <span className="text-muted-foreground">Note</span>
                            <span className="line-clamp-3 whitespace-pre-wrap">
                                {note.trim()}
                            </span>
                        </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                        <span className="font-medium">Total</span>
                        <span className="text-xl font-semibold tabular-nums">
                            <MoneyText value={total} />
                        </span>
                    </div>
                    {cash.received !== null && (
                        <SummaryRow label="Cash received">
                            <MoneyText value={cash.received} />
                        </SummaryRow>
                    )}
                    {cash.state === "change" && (
                        <SummaryRow label="Change due">
                            <span className="text-primary">
                                <MoneyText value={cash.amount} />
                            </span>
                        </SummaryRow>
                    )}
                </div>

                {errorMessage && (
                    <p role="alert" className="text-sm text-destructive">
                        {errorMessage}
                    </p>
                )}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        disabled={isPending}
                        onClick={() => onOpenChange(false)}
                    >
                        Back to order
                    </Button>
                    <Button
                        type="button"
                        size="xl"
                        autoFocus
                        disabled={isPending}
                        onClick={onConfirm}
                    >
                        {isPending ? "Completing sale..." : "Confirm sale"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
