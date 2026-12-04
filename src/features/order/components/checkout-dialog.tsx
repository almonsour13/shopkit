"use client";

import { useOrderStore } from "@/features/order/store/cart.store";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Textarea } from "@/shared/components/ui/textarea";
import { api } from "@/shared/lib/api";
import {
    MESSENGER_URL,
    buildOrderMessage,
    type OrderItem,
} from "@/shared/lib/messenger";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Loader2, MessageCircle } from "lucide-react";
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

type CreateOrderResponse = {
    reference: string;
};

function errorText(error: unknown) {
    if (isAxiosError(error)) {
        if (!error.response) return "Cannot reach the server";
        const data = error.response.data;
        if (typeof data?.error === "string") return data.error;
        return `Request failed (${error.response.status})`;
    }
    return error instanceof Error ? error.message : "Unknown error";
}

export function CheckoutDialog({ disabled }: { disabled?: boolean }) {
    const setQuantity = useOrderStore((s) => s.setQuantity);

    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");

    const validateOrder = useMutation({
        mutationFn: (items: { id: string; quantity: number }[]) =>
            api
                .post<ValidateResponse>("/api/order/validate", { items })
                .then((r) => r.data),
    });
    // const createOrder = useMutation({
    //     mutationFn: (items: { id: string; quantity: number }[]) =>
    //         api
    //             .post<CreateOrderResponse>("/api/order", { items })
    //             .then((r) => r.data),
    // });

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

            // const saved = await createOrder.mutateAsync(
            //     current.map((line) => ({
            //         id: line.product.id,
            //         quantity: line.quantity,
            //     })),
            // );
            setMessage(buildOrderMessage(order));
            setOpen(true);
        } catch (error) {
            console.error("Order preparation failed:", error);
            toast.error("Could not prepare your order.", {
                description: errorText(error),
            });
        }
    }

    function openMessenger() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return;
        }
        navigator.clipboard
            .writeText(message)
            .then(() =>
                toast.success("Order copied. Paste it in the chat and send."),
            )
            .catch(() =>
                toast.info(
                    "Copy the order text above and paste it in Messenger.",
                ),
            );

        window.open(MESSENGER_URL, "_blank", "noopener,noreferrer");
        setOpen(false);
    }

    async function copyOnly() {
        try {
            await navigator.clipboard.writeText(message);
            toast.success("Order copied");
        } catch {
            toast.error(
                "Could not copy. Select the text and copy it manually.",
            );
        }
    }

    return (
        <>
            <Button
                size="2xl"
                className="w-full"
                disabled={
                    disabled || validateOrder.isPending
                    // || createOrder.isPending
                }
                onClick={prepare}
            >
                {validateOrder.isPending ? (
                    // || createOrder.isPending
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                    <MessageCircle className="size-4" aria-hidden />
                )}
                Checkout Via Messenger
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="w-full md:max-w-xl">
                    <DialogHeader>
                        <DialogTitle>Review your order</DialogTitle>
                        <DialogDescription>
                            We&apos;ll copy this message and open Messenger.
                            Paste it in the chat and send it to confirm payment
                            and delivery with us.
                        </DialogDescription>
                    </DialogHeader>

                    <Textarea
                        readOnly
                        rows={10}
                        value={message}
                        className="font-mono text-sm"
                    />

                    <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                        {/* <Button
                            className="w-full sm:flex-1"
                            variant="outline"
                            size="2xl"
                            onClick={copyOnly}
                        >
                            <Copy className="size-4" aria-hidden />
                            Copy only
                        </Button> */}

                        <Button
                            className="w-full sm:flex-1"
                            size="2xl"
                            onClick={openMessenger}
                        >
                            <MessageCircle className="size-4" aria-hidden />
                            Copy &amp; open Messenger
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
