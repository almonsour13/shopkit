"use client";

import { buttonVariants } from "@/shared/components/ui/button";
import { copyText } from "@/shared/lib/clipboard";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { cn } from "@/shared/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";

type AskOnMessengerLinkProps = {
    label: string;
    /** The text copied for the customer. A function is read when they click. */
    message: string | (() => string);
    variant?: VariantProps<typeof buttonVariants>["variant"];
    size?: VariantProps<typeof buttonVariants>["size"];
    className?: string;
};

// A real link, so the browser opens Messenger as part of the click and never
// blocks it. The message is copied in the same click.
export function AskOnMessengerLink({
    label,
    message,
    variant = "outline",
    size = "xl",
    className,
}: AskOnMessengerLinkProps) {
    if (!MESSENGER_URL) return null;

    const handleClick = () => {
        const text = typeof message === "function" ? message() : message;
        void copyText(text).then((copied) => {
            if (copied) {
                toast.success("Message copied", {
                    description: "Paste it into Messenger and send.",
                });
            } else {
                toast.info("Messenger is opening", {
                    description:
                        "Type your question there. We'll reply as soon as we can.",
                });
            }
        });
    };

    return (
        <a
            href={MESSENGER_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            className={cn(buttonVariants({ variant, size }), className)}
        >
            <MessageCircle data-icon="inline-start" aria-hidden />
            {label}
            <span className="sr-only">(opens in a new tab)</span>
        </a>
    );
}
