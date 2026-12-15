"use client";

import PosCartPanel from "@/features/admin/orders/components/pos/pos-cart-panel";
import type { PosCartLine } from "@/features/admin/orders/hooks/use-pos-cart";
import { Button } from "@/shared/components/ui/button";
import { MoneyText } from "@/shared/components/money-text";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/shared/components/ui/sheet";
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
    return (
        <>
            <aside className="sticky top-20 hidden h-[calc(100svh-6rem)] w-full shrink-0 lg:block lg:w-96">
                <PosCartPanel {...props} />
            </aside>

            <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background p-3 pb-[env(safe-area-inset-bottom)] lg:hidden">
                <Sheet>
                    <SheetTrigger render={<Button className="h-auto w-full justify-between py-3" size="lg" />}>
                        <span className="flex items-center gap-2">
                            <ShoppingBag aria-hidden />
                            <span>{props.count} {props.count === 1 ? "item" : "items"}</span>
                        </span>
                        <span className="flex items-center gap-3">
                            <span className="font-semibold tabular-nums"><MoneyText value={props.total} /></span>
                            <span>View order</span>
                        </span>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[90dvh] max-h-[90dvh] gap-0 p-3" showCloseButton>
                        <SheetHeader className="sr-only">
                            <SheetTitle>Current order</SheetTitle>
                            <SheetDescription>Review items and complete this in-store sale.</SheetDescription>
                        </SheetHeader>
                        <div className="min-h-0 flex-1">
                            <PosCartPanel {...props} />
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </>
    );
}
