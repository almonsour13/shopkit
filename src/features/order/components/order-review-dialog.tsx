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
import { copyText } from "@/shared/lib/clipboard";
import { buildOrderMessage, MESSENGER_URL } from "@/shared/lib/messenger";
import { Check, Copy, Loader2, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type CreateOrderResponse = {
    reference: string;
    total: number;
    items: {
        productName: string;
        variantLabel?: string | null;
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

type CopyState = "idle" | "copied" | "failed";

export default function OrderReviewDialog({
    open,
    onOpenChange,
    items,
    summary,
}: OrderReviewDialogProps) {
    const clearOrder = useOrderStore((state) => state.clear);
    const messageRef = useRef<HTMLTextAreaElement>(null);
    const dialogContentRef = useRef<HTMLDivElement>(null);
    const [savedMessage, setSavedMessage] = useState<string | null>(null);
    // Keeps the total on screen after clearOrder() empties the cart.
    const [savedSummary, setSavedSummary] = useState<CheckoutSummary | null>(
        null,
    );
    const [copyState, setCopyState] = useState<CopyState>("idle");
    const [popupBlocked, setPopupBlocked] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const saved = savedMessage !== null;
    const shownSummary = savedSummary ?? summary;
    const message =
        savedMessage ??
        buildOrderMessage(
            items.map(({ name, variantLabel, price, quantity }) => ({
                name,
                variantLabel,
                price,
                quantity,
            })),
        );

    // If the copy was refused (for example the page lost focus), try again
    // as soon as the customer comes back to this tab.
    useEffect(() => {
        if (!savedMessage || copyState !== "failed") return;

        const retryCopy = async () => {
            if (await copyText(savedMessage, dialogContentRef.current)) {
                setCopyState("copied");
            }
        };
        window.addEventListener("focus", retryCopy);
        return () => window.removeEventListener("focus", retryCopy);
    }, [savedMessage, copyState]);

    function handleOpenChange(nextOpen: boolean) {
        if (!nextOpen) {
            if (isSaving) return;
            setSavedMessage(null);
            setSavedSummary(null);
            setCopyState("idle");
            setPopupBlocked(false);
        }
        onOpenChange(nextOpen);
    }

    function selectMessage() {
        // Leave the text selected so Ctrl+C / long-press works as a last resort.
        messageRef.current?.focus();
        messageRef.current?.select();
    }

    // Used by the manual Copy button. It is called straight from a click with
    // nothing awaited before it, so the browser allows the copy.
    async function handleCopyClick() {
        const copied = await copyText(message, dialogContentRef.current);
        setCopyState(copied ? "copied" : "failed");
        if (!copied) selectMessage();
    }

    // Called straight from a click, so the browser allows the new tab.
    function openMessengerTab() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return false;
        }

        const messengerWindow = window.open(MESSENGER_URL, "_blank");
        if (messengerWindow) messengerWindow.opener = null;
        const opened = Boolean(messengerWindow);
        setPopupBlocked(!opened);
        return opened;
    }

    async function saveOrder() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return;
        }
        if (isSaving || saved) return;

        setIsSaving(true);
        try {
            // Nothing is awaited before copyText(), so the copy starts inside
            // the click and the browser still treats it as a user gesture.
            const orderPromise = api
                .post<CreateOrderResponse>("/api/order", {
                    items: items.map(({ id, variantId, quantity }) => ({
                        id,
                        ...(variantId ? { variantId } : {}),
                        quantity,
                    })),
                })
                .then((response) => response.data);

            const messagePromise = orderPromise.then((order) =>
                buildOrderMessage(
                    order.items.map((item) => ({
                        name: item.productName,
                        variantLabel: item.variantLabel,
                        price: item.unitPrice,
                        quantity: item.quantity,
                    })),
                    order.reference,
                ),
            );

            // Starts now; resolves once the message text is ready.
            const copyPromise = copyText(
                messagePromise,
                dialogContentRef.current,
            );

            // Throws here if the order could not be created.
            await orderPromise;
            const finalMessage = await messagePromise;

            setSavedSummary(summary);
            setSavedMessage(finalMessage);
            // The order is now persisted for tracking; prevent a second checkout from the same cart.
            clearOrder();

            const copied = await copyPromise;
            setCopyState(copied ? "copied" : "failed");

            if (!copied) {
                // Wait a frame so the textarea shows the final message first.
                requestAnimationFrame(selectMessage);
                return;
            }

            openMessengerTab();
        } catch (error) {
            console.error("Order checkout failed:", error);
            toast.error("Could not save your order.", {
                description: errorMessage(error),
            });
        } finally {
            setIsSaving(false);
        }
    }

    // One instruction at a time, shown under the message.
    let status: string | null = null;
    if (saved) {
        if (copyState === "failed") {
            status = "Copy failed. Tap Copy, or select the text above.";
        } else if (copyState === "copied" && popupBlocked) {
            status = "Message copied. Tap Open Messenger, then paste it.";
        } else if (copyState === "copied") {
            status = "Message copied. Paste it in Messenger and send it.";
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={isSaving ? undefined : handleOpenChange}
        >
            <DialogContent ref={dialogContentRef} className="gap-4 md:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="text-lg tracking-tight">
                        Review your order
                    </DialogTitle>
                    <DialogDescription>
                        Review your order below. The message is copied for you
                        when you continue. Paste it in Messenger and send it so
                        the shop can confirm your order.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-end justify-between gap-4 rounded-lg border bg-muted/40 p-4">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Total
                        </p>
                        <p className="text-xs tabular-nums text-muted-foreground">
                            {shownSummary.units}{" "}
                            {shownSummary.units === 1 ? "unit" : "units"}
                        </p>
                    </div>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={shownSummary.total} />
                    </p>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex h-6 items-center justify-between">
                        <label
                            htmlFor="order-message"
                            className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
                        >
                            Message to send
                        </label>
                        {saved && (
                            <button
                                type="button"
                                className="flex items-center gap-1.5 text-sm font-medium"
                                onClick={handleCopyClick}
                            >
                                {copyState === "copied" ? (
                                    <Check className="size-3" aria-hidden />
                                ) : (
                                    <Copy className="size-3" aria-hidden />
                                )}
                                {copyState === "copied" ? "Copied" : "Copy"}
                            </button>
                        )}
                    </div>
                    <Textarea
                        id="order-message"
                        ref={messageRef}
                        readOnly
                        rows={8}
                        value={message}
                        onFocus={(event) => event.target.select()}
                        className="resize-none font-mono text-xs"
                    />
                    <p
                        role="status"
                        aria-live="polite"
                        className="min-h-4 text-xs text-muted-foreground"
                    >
                        {status}
                    </p>
                </div>

                <DialogFooter className="gap-2 sm:gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="xl"
                        disabled={isSaving}
                        onClick={() => handleOpenChange(false)}
                    >
                        {saved ? "Done" : "Back"}
                    </Button>
                    {saved ? (
                        <Button
                            type="button"
                            size="xl"
                            className="sm:flex-1"
                            onClick={() => openMessengerTab()}
                        >
                            <MessageCircle className="size-4" aria-hidden />
                            Open Messenger
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            size="xl"
                            className="sm:flex-1"
                            disabled={isSaving}
                            onClick={saveOrder}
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
                                ? "Preparing your order..."
                                : "Copy and send to Messenger"}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
