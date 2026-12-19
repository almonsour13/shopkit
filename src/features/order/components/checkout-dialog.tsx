"use client";

import OrderReviewDialog from "@/features/order/components/order-review-dialog";
import {
    useCheckoutPreparation,
    type CheckoutItem,
    type CheckoutSummary,
} from "@/features/order/hooks/use-checkout-preparation";
import { Button } from "@/shared/components/ui/button";
import { Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";

type CheckoutDialogProps = {
    disabled?: boolean;
};

export default function CheckoutDialog({ disabled }: CheckoutDialogProps) {
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState<CheckoutItem[]>([]);
    const [summary, setSummary] = useState<CheckoutSummary>({
        total: 0,
        units: 0,
    });
    const { prepare, isPending } = useCheckoutPreparation({
        onPrepared: (preparedItems, preparedSummary) => {
            setItems(preparedItems);
            setSummary(preparedSummary);
            setOpen(true);
        },
    });

    return (
        <>
            <Button
                size="xl"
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
                items={items}
                summary={summary}
            />
        </>
    );
}
