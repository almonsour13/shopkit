import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { MoneyText } from "@/shared/components/money-text";
import { Textarea } from "@/shared/components/ui/textarea";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { Check, Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type CheckoutSummary = { total: number; units: number };

type OrderReviewDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    message: string;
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
    message,
    summary,
}: OrderReviewDialogProps) {
    const [copied, setCopied] = useState(false);

    async function copyOnly() {
        const success = await copyText(message);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } else {
            toast.info("Select the text above and copy it manually.");
        }
    }

    async function openMessenger() {
        if (!MESSENGER_URL) {
            toast.error("Messenger is not configured.");
            return;
        }

        const messengerWindow = window.open(MESSENGER_URL, "_blank");
        if (messengerWindow) messengerWindow.opener = null;
        const copied = await copyText(message);

        if (!messengerWindow) {
            if (copied) {
                setCopied(true);
                toast.success(
                    "Order copied. Open Messenger and paste it to send.",
                );
            } else {
                toast.info(
                    "Messenger didn't open. Copy the message above and open Messenger to continue.",
                );
            }
            return;
        }

        if (copied) {
            toast.success("Order copied. Paste it in the chat and send.");
            onOpenChange(false);
            return;
        }

        toast.info(
            "Messenger opened. Copy the message above and paste it into the chat.",
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-4 md:max-w-xl">
                <DialogHeader>
                    <DialogTitle className="text-lg tracking-tight">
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
                            {summary.units} {summary.units === 1 ? "unit" : "units"}
                        </p>
                    </div>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={summary.total} />
                    </p>
                </div>

                <div className="flex flex-col gap-2">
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
                            className="h-8 px-2"
                            onClick={copyOnly}
                        >
                            {copied ? (
                                <Check className="size-4 text-primary" aria-hidden />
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
                        onClick={() => onOpenChange(false)}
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
                        Copy order &amp; open Messenger
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
