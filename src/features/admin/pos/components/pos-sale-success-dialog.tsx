"use client";

import { PAYMENT_METHOD_LABELS } from "@/features/admin/orders/constants";
import {
    buildReceiptText,
    type SaleReceipt,
} from "@/features/admin/pos/lib/pos-receipt";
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
import { useHasPermission } from "@/features/auth";
import { cn } from "@/shared/lib/utils";
import { CheckCircle2, Copy, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

// Everything the dialog shows comes from the receipt snapshot taken at the
// moment the sale was recorded (items, cash, change, time).
type PosSaleSuccessProps = {
    receipt: SaleReceipt;
    onNewSale: () => void;
};

export default function PosSaleSuccess({
    receipt,
    onNewSale,
}: PosSaleSuccessProps) {
    const { number, items, total, customerName, cashReceived, change } = receipt;
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const canViewOrders = useHasPermission("orders.view");

    // New: copy a plain-text receipt, for sending to a customer who asks for one.
    const copyReceipt = async () => {
        try {
            await navigator.clipboard.writeText(buildReceiptText(receipt));
            toast.success("Receipt copied", { id: "pos-receipt-copy" });
        } catch {
            toast.error("Couldn't copy the receipt", { id: "pos-receipt-copy" });
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onNewSale();
            }}
        >
            <DialogContent className="sm:max-w-md">
                <div className="flex flex-col items-center gap-3 pt-2 text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary ring-8 ring-primary/5">
                        <CheckCircle2 className="size-7" aria-hidden />
                    </div>
                    <DialogHeader className="items-center text-center">
                        <DialogTitle className="text-2xl">
                            Sale completed
                        </DialogTitle>
                        <DialogDescription>
                            Order #{number} &middot; {receipt.dateLabel}
                        </DialogDescription>
                    </DialogHeader>
                    {/* the amount to confirm out loud is the biggest thing on screen */}
                    <p className="text-4xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={total} />
                    </p>
                </div>

                {change > 0 && (
                    <div
                        role="status"
                        className="flex items-center justify-between gap-4 rounded-md bg-primary/10 px-4 py-3 text-primary"
                    >
                        <span className="font-medium">Change due</span>
                        <span className="text-2xl font-semibold tabular-nums">
                            <MoneyText value={change} />
                        </span>
                    </div>
                )}

                <div className="flex flex-col rounded-md border">
                    <ul className="max-h-48 divide-y overflow-y-auto">
                        {items.map((item, index) => (
                            <li
                                key={`${item.name}-${index}`}
                                className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                            >
                                <div className="flex min-w-0 flex-col gap-0.5">
                                    <span className="line-clamp-2 font-medium leading-snug">
                                        {item.name}
                                    </span>
                                    <span className="text-xs tabular-nums text-muted-foreground">
                                        {item.quantity} &times;{" "}
                                        <MoneyText value={item.unitPrice} />
                                    </span>
                                </div>
                                <span className="shrink-0 font-medium tabular-nums">
                                    <MoneyText value={item.total} />
                                </span>
                            </li>
                        ))}
                    </ul>
                    <dl className="flex flex-col gap-1.5 border-t px-3 py-3 text-sm">
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">Items</dt>
                            <dd className="tabular-nums">{itemCount}</dd>
                        </div>
                        {customerName?.trim() && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">Customer</dt>
                                <dd className="truncate">{customerName.trim()}</dd>
                            </div>
                        )}
                        <div className="flex justify-between gap-4">
                            <dt className="text-muted-foreground">Payment</dt>
                            <dd>{PAYMENT_METHOD_LABELS[receipt.paymentMethod]}</dd>
                        </div>
                        {cashReceived !== null && (
                            <div className="flex justify-between gap-4">
                                <dt className="text-muted-foreground">Cash received</dt>
                                <dd className="tabular-nums">
                                    <MoneyText value={cashReceived} />
                                </dd>
                            </div>
                        )}
                    </dl>
                </div>

                <DialogFooter className="gap-2 sm:flex-col">
                    <Button onClick={onNewSale} size="xl" autoFocus className="w-full">
                        <Plus data-icon="inline-start" />
                        New sale
                    </Button>
                    {/* Print receipt is built but not shown yet (no printer to test with):
                        render <PosPrintReceiptButton receipt={receipt} /> here when ready. */}
                    <div
                        className={cn(
                            "grid gap-2",
                            canViewOrders && "grid-cols-2",
                        )}
                    >
                        <Button
                            variant="outline"
                            size="xl"
                            onClick={copyReceipt}
                        >
                            <Copy data-icon="inline-start" />
                            Copy receipt
                        </Button>
                        {canViewOrders && (
                            <Button
                                variant="outline"
                                size="xl"
                                render={<Link href={`/admin/orders/${number}`} />}
                            >
                                View order
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
