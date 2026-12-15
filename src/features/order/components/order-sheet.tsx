// order-sheet.tsx
"use client";

import OrderPanel from "@/features/order/components/order-panel";
import { useOrderSummary } from "@/features/order/hooks/use-order-summary";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/shared/components/ui/sheet";
import { useMediaQuery } from "@/shared/hooks/use-media-query";
import { cn } from "@/shared/lib/utils";
import { ShoppingBag } from "lucide-react";
import { useState, type ReactNode } from "react";

type OrderSheetProps = {
    trigger?: ReactNode;
    triggerClassName?: string;
};

function CountBadge({
    count,
    className,
}: {
    count: number;
    className?: string;
}) {
    if (count < 1) return null;

    return (
        <span
            aria-hidden
            className={cn(
                "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold leading-none text-primary-foreground tabular-nums",
                className,
            )}
        >
            {count > 99 ? "99+" : count}
        </span>
    );
}

export default function OrderSheet({ trigger, triggerClassName }: OrderSheetProps) {
    const [orderOpen, setOrderOpen] = useState(false);
    const isDesktop = useMediaQuery("(min-width: 1024px)");
    const { itemCount } = useOrderSummary();

    return (
        <Sheet open={orderOpen} onOpenChange={setOrderOpen}>
            {/* The trigger owns the accessible name and focus ring, so any visual
                `trigger` you pass in stays accessible. Without one, we render a
                bag icon button with a count badge. */}
            <SheetTrigger
                aria-label={`Open order (${itemCount} ${
                    itemCount === 1 ? "item" : "items"
                })`}
                className={cn(
                    trigger
                        ? "rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        : cn(
                              buttonVariants({
                                  variant: "ghost",
                                  size: "icon",
                              }),
                              "relative",
                          ),
                    triggerClassName,
                )}
            >
                {trigger ?? (
                    <>
                        <ShoppingBag className="size-5" aria-hidden />
                        <CountBadge
                            count={itemCount}
                            className="absolute -right-1 -top-1"
                        />
                    </>
                )}
            </SheetTrigger>
            {/* Sheet content is a full-bleed panel; the nested OrderPanel also stays square inside it. */}
            <SheetContent
                side={isDesktop ? "right" : "bottom"}
                className={cn(
                    "gap-0",
                    "data-[side=right]:w-full data-[side=right]:sm:max-w-md",
                    "data-[side=bottom]:h-[90dvh] data-[side=bottom]:rounded-t-2xl",
                )}
            >
                {!isDesktop && (
                    <div
                        className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/30"
                        aria-hidden
                    />
                )}
                <SheetHeader className="gap-1 border-b p-4 pr-16">
                    <div className="flex items-center gap-2">
                        <SheetTitle className="text-lg font-semibold tracking-tight">
                            Your order
                        </SheetTitle>
                        <CountBadge count={itemCount} className="static" />
                    </div>
                    <SheetDescription>
                        {itemCount > 0
                            ? "Review your items, then check out via Messenger."
                            : "Nothing here yet."}
                    </SheetDescription>
                </SheetHeader>
                <div className="flex min-h-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
                    <OrderPanel
                        className="rounded-none border-0 p-0"
                        onNavigate={() => setOrderOpen(false)}
                    />
                </div>
            </SheetContent>
        </Sheet>
    );
}
