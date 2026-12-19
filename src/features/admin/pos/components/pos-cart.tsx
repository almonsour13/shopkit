"use client";

import PosCartPanel, {
    type PosCartPanelProps,
} from "@/features/admin/pos/components/pos-cart-panel";
import { MoneyText } from "@/shared/components/money-text";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";
import { ShoppingBag } from "lucide-react";

// Props are shared with the panel (cash received was added in one place).
export default function PosCart(props: PosCartPanelProps) {
    return (
        <>
            <aside className="sticky top-8 hidden h-full w-full shrink-0 lg:block lg:w-96">
                <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden p-0 border-0 rounded-none border-l">
                    <CardHeader className="border-b p-4">
                        <CardTitle className="text-base">
                            Current order
                        </CardTitle>
                        <CardDescription>
                            Review items and complete this in-store sale.
                        </CardDescription>
                    </CardHeader>
                    <PosCartPanel {...props} />
                </Card>
            </aside>
            <div className="h-16 sticky inset-x-0 bottom-0 z-20 border-t bg-sidebar  py-2 xl:py-4 p-4  lg:hidden">
                <Sheet>
                    <SheetTrigger
                        render={
                            <Button
                                className={cn(
                                    buttonVariants({ size: "xl" }),
                                    "w-full size",
                                )}
                            />
                        }
                    >
                        <span className="flex items-center gap-2">
                            <ShoppingBag aria-hidden />
                            <span>
                                {props.count}{" "}
                                {props.count === 1 ? "item" : "items"}
                            </span>
                        </span>
                        <span className="flex items-center gap-3">
                            <span className="font-semibold tabular-nums">
                                <MoneyText value={props.total} />
                            </span>
                            <span>View order</span>
                        </span>
                    </SheetTrigger>
                    <SheetContent
                        side="bottom"
                        className="data-[side=bottom]:h-[90dvh] data-[side=bottom]:rounded-t-2xl gap-0"
                    >
                        <SheetHeader className="gap-1 border-b p-4 pr-16">
                            <SheetTitle>Current order</SheetTitle>
                            <SheetDescription>
                                Review items and complete this in-store sale.
                            </SheetDescription>
                        </SheetHeader>
                        <div className="flex min-h-0 flex-1 flex-col pb-[env(safe-area-inset-bottom)]">
                            <Card className="h-full min-h-0 gap-0 p-0 border-0 sm:border">
                                <PosCartPanel {...props} />
                            </Card>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </>
    );
}
