"use client";

import { useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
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
        description: "This sale will be marked void. All items will be restored to inventory and logged as a void adjustment.",
        confirm: "Void sale",
    },
    RETURN: {
        title: "Return this sale?",
        description: "This records a full-sale return. Every item will be restored to inventory and logged as a return. This action can only be recorded once.",
        confirm: "Record return",
    },
};

export default function SaleActionDialog({ number, action, onClose }: SaleActionDialogProps) {
    const mutation = useSaleAction();
    const [error, setError] = useState<string | null>(null);
    if (!action) return null;

    const copy = ACTION_COPY[action];
    const confirm = async () => {
        setError(null);
        try {
            await mutation.mutateAsync({ number, action });
            onClose();
        } catch (reason) {
            setError(errorMessage(reason));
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
                {error && (
                    <div role="alert" className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <p className="font-medium">{error}</p>
                    </div>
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
