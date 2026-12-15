"use client";

import PosCartLineItem from "@/features/admin/orders/components/pos/pos-cart-line-item";
import type { PosCartLine } from "@/features/admin/orders/hooks/use-pos-cart";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { MoneyText } from "@/shared/components/money-text";
import { StatusPanel } from "@/shared/components/status-panel";
import { ShoppingCart, Trash2 } from "lucide-react";

type PosCartPanelProps = {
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

export default function PosCartPanel({
    lines,
    count,
    total,
    customerName,
    note,
    isPending,
    errorMessage,
    onCustomerNameChange,
    onNoteChange,
    onQuantityChange,
    onClear,
    onComplete,
}: PosCartPanelProps) {
    const clearOrder = () => {
        if (window.confirm("Clear this order? This removes every item and cannot be undone.")) {
            onClear();
        }
    };

    return (
        <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden p-0">
            <CardHeader className="flex shrink-0 flex-row items-center justify-between border-b p-4">
                <div className="flex flex-col gap-1">
                    <CardTitle className="text-base">Current order</CardTitle>
                    <p className="text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</p>
                </div>
                {lines.length > 0 && (
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={clearOrder}>
                        <Trash2 aria-hidden />
                        Clear order
                    </Button>
                )}
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto p-0">
                {lines.length > 0 ? (
                    <ul className="divide-y">
                        {lines.map((line) => (
                            <PosCartLineItem key={line.product.id} line={line} onQuantityChange={onQuantityChange} />
                        ))}
                    </ul>
                ) : (
                    <StatusPanel icon={ShoppingCart} title="Your order is empty" description="Select an in-stock product to start a sale." variant="plain" className="min-h-48 flex-1 justify-center p-6" />
                )}

                <div className="border-t p-4">
                    <FieldGroup className="gap-3">
                        <Field>
                            <FieldLabel htmlFor="pos-customer-name">Customer name <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                            <Input id="pos-customer-name" autoComplete="off" maxLength={100} value={customerName} onChange={(event) => onCustomerNameChange(event.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="pos-order-note">Note <span className="font-normal text-muted-foreground">(optional)</span></FieldLabel>
                            <Textarea id="pos-order-note" rows={2} maxLength={500} value={note} onChange={(event) => onNoteChange(event.target.value)} />
                        </Field>
                    </FieldGroup>
                </div>
            </CardContent>

            <CardFooter className="flex shrink-0 flex-col gap-3 border-t bg-muted/30 p-4">
                {errorMessage && <p role="alert" className="w-full text-sm text-destructive">{errorMessage}</p>}
                <div className="flex w-full items-end justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Total</p>
                        <p className="text-sm text-muted-foreground">{count} {count === 1 ? "item" : "items"}</p>
                    </div>
                    <p className="text-2xl font-semibold tabular-nums tracking-tight"><MoneyText value={total} /></p>
                </div>
                <Button type="button" className="w-full" size="xl" disabled={lines.length === 0 || isPending} onClick={onComplete}>
                    {isPending ? "Completing sale..." : "Complete sale"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">Record the sale after payment is received in store.</p>
            </CardFooter>
        </Card>
    );
}
