"use client";

import { useRecordStockCount } from "@/features/admin/inventory/hooks/use-record-stock-count";
import type { InventoryItem } from "@/features/admin/inventory/types";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { errorMessage } from "@/shared/lib/api";
import { useState, type FormEvent } from "react";

type StockAuditTarget = Pick<
    InventoryItem,
    "id" | "name" | "sku" | "stocks" | "lowStockAt"
> & {
    variantId?: string;
    variantLabel?: string | null;
    /** Product id or slug used in the stock endpoint path. */
    targetId?: string;
};

type StockAuditDialogProps = {
    product: StockAuditTarget;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function StockAuditDialog({
    product,
    open,
    onOpenChange,
}: StockAuditDialogProps) {
    const [counted, setCounted] = useState(String(product.stocks));
    const [note, setNote] = useState("");
    const [error, setError] = useState<string | null>(null);
    const recordCount = useRecordStockCount();
    const parsedCount = counted.trim() === "" ? NaN : Number(counted);
    const valid = Number.isSafeInteger(parsedCount) && parsedCount >= 0;
    const variance = valid ? parsedCount - product.stocks : null;
    const busy = recordCount.isPending;

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!valid) {
            setError("Enter a whole number that is zero or greater.");
            return;
        }
        if (variance !== 0 && !note.trim()) {
            setError("Enter a reason for the stock adjustment.");
            return;
        }
        setError(null);
        try {
            await recordCount.mutateAsync({
                id: product.targetId ?? product.id,
                variantId: product.variantId,
                countedStock: parsedCount,
                expectedStock: product.stocks,
                note: note.trim() || "Physical stock count verified",
            });
            onOpenChange(false);
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!busy) {
                    if (next) {
                        setCounted(String(product.stocks));
                        setNote("");
                        setError(null);
                    }
                    onOpenChange(next);
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <DialogHeader>
                        <DialogTitle>Record stock count</DialogTitle>
                        <DialogDescription>
                            {product.name}
                            {product.variantLabel &&
                            product.variantLabel !== "Default"
                                ? ` · ${product.variantLabel}`
                                : ""}{" "}
                            · SKU {product.sku}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <p className="text-sm text-muted-foreground">
                            Current system quantity
                        </p>
                        <p className="mt-1 text-2xl font-semibold tabular-nums">
                            {product.stocks}
                        </p>
                    </div>
                    <Field>
                        <FieldLabel htmlFor={`stock-count-${product.id}`}>
                            Physical quantity counted
                        </FieldLabel>
                        <Input
                            id={`stock-count-${product.id}`}
                            inputMode="numeric"
                            type="number"
                            min={0}
                            step={1}
                            value={counted}
                            onChange={(event) => setCounted(event.target.value)}
                            aria-invalid={Boolean(error)}
                            autoFocus
                        />
                        <FieldDescription>
                            {variance === null
                                ? "Enter the quantity physically on hand."
                                : variance === 0
                                  ? "Count matches the system quantity."
                                  : `Variance: ${variance > 0 ? "+" : ""}${variance} units; system stock will be adjusted to ${parsedCount}.`}
                        </FieldDescription>
                    </Field>
                    <Field>
                        <FieldLabel htmlFor={`stock-count-note-${product.id}`}>
                            Reason{" "}
                            {variance !== 0 && (
                                <span className="text-destructive">*</span>
                            )}
                        </FieldLabel>
                        <Textarea
                            id={`stock-count-note-${product.id}`}
                            value={note}
                            onChange={(event) =>
                                setNote(event.target.value.slice(0, 200))
                            }
                            maxLength={200}
                            placeholder="Explain the stock difference, if any"
                        />
                    </Field>
                    {error && <FieldError>{error}</FieldError>}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            size="xl"
                            disabled={busy}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="xl"
                            disabled={busy || !valid}
                        >
                            {busy ? "Saving count…" : "Save stock count"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
