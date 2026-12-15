"use client";

import { useOrderStore } from "@/features/order/store/order-store";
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
import { api } from "@/shared/lib/api";
import { MoneyText } from "@/shared/components/money-text";
import {
    MESSENGER_URL,
    buildOrderMessage,
    type OrderItem,
} from "@/shared/lib/messenger";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Check, Copy, Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type ValidateResponse = {
    products: {
        id: string;
        name: string;
        price: number | string;
        stocks: number;
    }[];
};

function errorText(error: unknown) {
    if (isAxiosError(error)) {
        if (!error.response) return "Cannot reach the server";
        const data = error.response.data;
        if (typeof data?.message === "string") return data.message;
        return `Request failed (${error.response.status})`;
    }
    return error instanceof Error ? error.message : "Unknown error";
}

async function copyText(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false; // no clipboard API, or permission denied
    }
}

type CheckoutDialogProps = {
    disabled?: boolean;
};

export default function CheckoutDialog({ disabled }: CheckoutDialogProps) {
    const setQuantity = useOrderStore((s) => s.setQuantity);

    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [summary, setSummary] = useState({ total: 0, units: 0 });
    const [copied, setCopied] = useState(false);

    const validateOrder = useMutation({
        mutationFn: (items: { id: string; quantity: number }[]) =>
            api
                .post<ValidateResponse>("/api/order/validate", { items })
                .then((r) => r.data),
    });

    async function prepare() {
        const current = useOrderStore.getState().lines;
        if (current.length === 0) return;

        try {
            const { products } = await validateOrder.mutateAsync(
                current.map((l) => ({
                    id: l.product.id,
                    quantity: l.quantity,
                })),
            );
            const fresh = new Map(products.map((p) => [p.id, p]));

            const order: OrderItem[] = [];
            let adjusted = false;

            for (const { product, quantity } of current) {
                const f = fresh.get(product.id);
                if (!f || f.stocks <= 0) {
                    setQuantity(product.id, 0);
                    adjusted = true;
                    continue;
                }
                const qty = Math.min(quantity, f.stocks);
                if (qty !== quantity) {
                    setQuantity(product.id, qty);
                    adjusted = true;
                }
                order.push({
                    name: f.name,
                    price: Number(f.price),
                    quantity: qty,
                });
            }

            if (order.length === 0) {
                toast.error("The items in your order are no longer available.");
                return;
            }
            if (adjusted) {
                toast.warning(
                    "Some items were unavailable or limited by stock. Please review your order.",
                );
                return;
            }

            setSummary({
                total: order.reduce((s, i) => s + i.price * i.quantity, 0),
                units: order.reduce((s, i) => s + i.quantity, 0),
            });
            setMessage(buildOrderMessage(order));
            setCopied(false);
            setOpen(true);
        } catch (error) {
            console.error("Order preparation failed:", error);
            toast.error("Could not prepare your order.", {
                description: errorText(error),
            });
        }
    }

    async function copyOnly() {
        const ok = await copyText(message);
        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } else {
            toast.info("Select the text above and copy it manually.");
        }
    }

    function openMessenger() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return;
        }

        // open first, inside the click, so popup blockers allow it
        window.open(MESSENGER_URL, "_blank", "noopener,noreferrer");

        void copyText(message).then((ok) =>
            ok
                ? toast.success("Order copied. Paste it in the chat and send.")
                : toast.info("Copy the order text and paste it in Messenger."),
        );
        setOpen(false);
    }

    return (
        <>
            <Button
                size="2xl"
                className="w-full"
                disabled={disabled || validateOrder.isPending}
                onClick={prepare}
            >
                {validateOrder.isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                    <MessageCircle className="size-4" aria-hidden />
                )}
                {validateOrder.isPending
                    ? "Checking stock..."
                    : "Checkout via Messenger"}
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="w-full gap-5 md:max-w-xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl tracking-tight">
                            Review your order
                        </DialogTitle>
                        <DialogDescription>
                            Send this to us on Messenger to confirm payment and
                            delivery.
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

                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <label
                                htmlFor="order-message"
                                className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
                            >
                                Message to send
                            </label>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2"
                                onClick={copyOnly}
                            >
                                {copied ? (
                                    <Check
                                        className="size-4 text-emerald-600"
                                        aria-hidden
                                    />
                                ) : (
                                    <Copy className="size-4" aria-hidden />
                                )}
                                {copied ? "Copied" : "Copy"}
                            </Button>
                        </div>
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
                            onClick={() => setOpen(false)}
                        >
                            Back
                        </Button>
                        <Button
                            type="button"
                            size="2xl"
                            className="sm:flex-1"
                            onClick={openMessenger}
                        >
                            <MessageCircle className="size-4" aria-hidden />
                            Copy &amp; open Messenger
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
