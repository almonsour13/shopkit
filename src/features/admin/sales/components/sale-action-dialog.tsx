"use client";

import { useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { FormAlert } from "@/shared/components/form-alert";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Textarea } from "@/shared/components/ui/textarea";
import { errorMessage } from "@/shared/lib/api";
import { useSaleAction } from "@/features/admin/sales/hooks/use-sale-action";
import type { SaleAction } from "@/features/admin/sales/types";

type SaleActionDialogProps = {
    number: number;
    action: SaleAction | null;
    onClose: () => void;
};

const ACTION_COPY: Record<SaleAction, { title: string; description: string; confirm: string }> = {
    VOID: {
        title: "Void this sale?",
        description: "This sale will be marked void. All items will be restored to inventory and the reason will be saved in its audit history.",
        confirm: "Void sale",
    },
    RETURN: {
        title: "Return this sale?",
        description: "This records a full-sale return. Every item will be restored to inventory and logged as a return. This action can only be recorded once.",
        confirm: "Record return",
    },
};

export default function SaleActionDialog(props: SaleActionDialogProps) {
    if (!props.action) return null;

    // Remount the form when the selected action changes, resetting its local state without an effect.
    return <SaleActionDialogContent key={props.action} {...props} action={props.action} />;
}

function SaleActionDialogContent({
    number,
    action,
    onClose,
}: Omit<SaleActionDialogProps, "action"> & { action: SaleAction }) {
    const mutation = useSaleAction();
    const [reason, setReason] = useState("");
    const [error, setError] = useState<string | null>(null);
    const copy = ACTION_COPY[action];

    const confirm = async () => {
        if (action === "VOID" && !reason.trim()) {
            setError("Enter a reason before voiding this sale.");
            return;
        }

        setError(null);
        try {
            await mutation.mutateAsync({
                number,
                action,
                ...(action === "VOID" ? { reason: reason.trim() } : {}),
            });
            onClose();
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog open onOpenChange={(open) => !open && !mutation.isPending && onClose()}>
            <DialogContent className="gap-5 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg tracking-tight">{copy.title}</DialogTitle>
                    <DialogDescription>
                        <span className="font-medium tabular-nums text-foreground">Sale #{number}</span>. {copy.description}
                    </DialogDescription>
                </DialogHeader>
                {action === "VOID" && (
                    <Field>
                        <FieldLabel htmlFor="sale-void-reason">Reason for voiding</FieldLabel>
                        <Textarea
                            id="sale-void-reason"
                            value={reason}
                            onChange={(event) => setReason(event.target.value.slice(0, 300))}
                            maxLength={300}
                            placeholder="e.g. Duplicate transaction, incorrect sale entry"
                            aria-invalid={Boolean(error)}
                        />
                    </Field>
                )}
                {error && (
                    <FormAlert
                        className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                        icon={
                            <AlertCircle
                                className="mt-0.5 size-4 shrink-0"
                                aria-hidden
                            />
                        }
                    >
                        <p className="font-medium">{error}</p>
                    </FormAlert>
                )}
                <DialogFooter>
                    <Button type="button" variant="outline" disabled={mutation.isPending} onClick={onClose} size="xl">
                        Keep sale
                    </Button>
                    <Button type="button" variant={action === "VOID" ? "destructive" : "default"} disabled={mutation.isPending} onClick={confirm} size="xl">
                        {mutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                        {mutation.isPending ? "Saving..." : copy.confirm}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
