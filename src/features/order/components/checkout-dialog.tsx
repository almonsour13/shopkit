"use client";

import { useCheckoutPreparation } from "@/features/order/hooks/use-checkout-preparation";
import OrderReviewDialog from "@/features/order/components/order-review-dialog";
import { Button } from "@/shared/components/ui/button";
import { MessageCircle, Loader2 } from "lucide-react";
import { useState } from "react";

type CheckoutDialogProps = {
    disabled?: boolean;
};

export default function CheckoutDialog({ disabled }: CheckoutDialogProps) {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [summary, setSummary] = useState({ total: 0, units: 0 });
    const { prepare, isPending } = useCheckoutPreparation({
        onPrepared: (preparedMessage, preparedSummary) => {
            setMessage(preparedMessage);
            setSummary(preparedSummary);
            setOpen(true);
        },
    });

    return (
        <>
            <Button
                size="2xl"
                className="w-full"
                disabled={disabled || isPending}
                onClick={prepare}
            >
                {isPending ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                    <MessageCircle className="size-4" aria-hidden />
                )}
                {isPending ? "Checking stock..." : "Check out via Messenger"}
            </Button>
            <OrderReviewDialog
                open={open}
                onOpenChange={setOpen}
                message={message}
                summary={summary}
            />
        </>
    );
}
