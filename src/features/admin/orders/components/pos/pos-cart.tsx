"use client";

import PosCartPanel from "@/features/admin/orders/components/pos/pos-cart-panel";
import type { PosCartLine } from "@/features/admin/orders/hooks/use-pos-cart";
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

type PosCartProps = {
    lines: PosCartLine[];
    count: number;
    total: number;
    customerName: string;
    note: string;
    isPending: boolean;
    errorMessage?: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onQuantityChange: (productId: string, quantity: number) => void;
    onClear: () => void;
    onComplete: () => void;
};

export default function PosCart(props: PosCartProps) {
    const { lines, count } = props;

    const empty = lines.length === 0;
    return (
        <>
            <aside className="sticky top-8 hidden h-[calc(100svh-6rem)] w-full shrink-0 lg:block lg:w-96">
                <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden p-0 border-0 sm:border">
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

            <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-sidebar p-4 lg:hidden">
                <Sheet>
                    <SheetTrigger
                        render={
                            <Button
                                className={cn(
                                    buttonVariants({ size: "2xl" }),
                                    "w-full",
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
