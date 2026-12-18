"use client";

import type {
    CheckoutItem,
    CheckoutSummary,
} from "@/features/order/hooks/use-checkout-preparation";
import { useOrderStore } from "@/features/order/store/order-store";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { api, errorMessage } from "@/shared/lib/api";
import { buildOrderMessage, MESSENGER_URL } from "@/shared/lib/messenger";
import { Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type CreateOrderResponse = {
    reference: string;
    total: number;
    items: {
        productName: string;
        unitPrice: number;
        quantity: number;
    }[];
};

type OrderReviewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: CheckoutItem[];
    summary: CheckoutSummary;
};

async function copyText(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

export default function OrderReviewDialog({
    open,
    onOpenChange,
    items,
    summary,
}: OrderReviewDialogProps) {
    const clearOrder = useOrderStore((state) => state.clear);
    const [savedMessage, setSavedMessage] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const message =
        savedMessage ??
        buildOrderMessage(
            items.map(({ name, price, quantity }) => ({
                name,
                price,
                quantity,
            })),
        );

    function handleOpenChange(nextOpen: boolean) {
        if (!nextOpen && !isSaving) setSavedMessage(null);
        onOpenChange(nextOpen);
    }

    async function openMessenger() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return;
        }
        if (isSaving) return;

        // Open synchronously from the click so the browser does not block the tab.
        const messengerWindow = window.open("about:blank", "_blank");
        if (messengerWindow) messengerWindow.opener = null;

        setIsSaving(true);
        try {
            let finalMessage = savedMessage;

            if (!finalMessage) {
                const response = await api.post<CreateOrderResponse>(
                    "/api/order",
                    {
                        items: items.map(({ id, quantity }) => ({
                            id,
                            quantity,
                        })),
                    },
                );
                const createdOrder = response.data;
                finalMessage = buildOrderMessage(
                    createdOrder.items.map((item) => ({
                        name: item.productName,
                        price: item.unitPrice,
                        quantity: item.quantity,
                    })),
                    createdOrder.reference,
                );
                setSavedMessage(finalMessage);
                // The pending order is now persisted; prevent a second checkout from the same cart.
                clearOrder();
            }

            if (messengerWindow) {
                messengerWindow.location.href = MESSENGER_URL;
            }

            const copied = await copyText(finalMessage);
            if (copied) {
                toast.success(
                    messengerWindow
                        ? "Pending order saved. Paste the copied summary in Messenger and send it."
                        : "Pending order saved and copied. Open Messenger and paste the summary to send it.",
                );
                handleOpenChange(false);
                return;
            }

            toast.info(
                messengerWindow
                    ? "Pending order saved and Messenger opened. Copy the order summary from the text box and send it."
                    : "Pending order saved. Copy the order summary from the text box, then open Messenger and send it.",
            );
        } catch (error) {
            messengerWindow?.close();
            console.error("Order checkout failed:", error);
            toast.error("Could not save your order.", {
                description: errorMessage(error),
            });
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={isSaving ? undefined : handleOpenChange}
        >
            <DialogContent className="gap-4 md:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="text-lg tracking-tight">
                        Review your order
                    </DialogTitle>
                    <DialogDescription>
                        Your order will be saved as pending. Then send the
                        copied summary on Messenger so the shop can confirm the
                        details. Stock is not deducted until the admin approves
                        the order.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-end justify-between gap-4 rounded-lg border bg-muted/40 p-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Total
                        </p>
                        <p className="text-xs tabular-nums text-muted-foreground">
                            {summary.units}{" "}
                            {summary.units === 1 ? "unit" : "units"}
                        </p>
                    </div>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={summary.total} />
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="order-message"
                        className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
                    >
                        Message to send
                    </label>
                    <Textarea
                        id="order-message"
                        readOnly
                        rows={8}
                        value={message}
                        className="resize-none font-mono text-xs"
                    />
                </div>

                <DialogFooter className="gap-2 sm:gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="2xl"
                        disabled={isSaving}
                        onClick={() => handleOpenChange(false)}
                    >
                        Back
                    </Button>
                    <Button
                        type="button"
                        size="2xl"
                        className="sm:flex-1"
                        disabled={isSaving}
                        onClick={openMessenger}
                    >
                        {isSaving ? (
                            <Loader2
                                className="size-4 animate-spin"
                                aria-hidden
                            />
                        ) : (
                            <MessageCircle className="size-4" aria-hidden />
                        )}
                        {isSaving
                            ? "Saving pending order..."
                            : savedMessage
                              ? "Open Messenger again"
                              : "Save order & open Messenger"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
