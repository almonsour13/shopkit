import { MoneyText } from "@/shared/components/money-text";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { CheckCircle2, Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type PosSaleSuccessDialogProps = {
    number: number;
    total: number;
    /** New: shown so the cashier can confirm what was just rung up. */
    itemCount: number;
    customerName?: string;
    /** New: cash typed in the calculator, if any. */
    cashReceived: number | null;
    /** New: change to hand back; 0 when no cash was entered or it was exact. */
    change: number;
    onNewSale: () => void;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-medium tabular-nums">{children}</span>
        </div>
    );
}

export default function PosSaleSuccessDialog({
    number,
    total,
    itemCount,
    customerName,
    cashReceived,
    change,
    onNewSale,
}: PosSaleSuccessDialogProps) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open) onNewSale();
            }}
        >
            <DialogContent className="sm:max-w-md">
                <div className="flex flex-col items-center gap-4 py-2 text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <CheckCircle2 className="size-7" aria-hidden />
                    </div>
                    <DialogHeader className="items-center text-center">
                        <DialogTitle className="text-2xl">
                            Sale completed
                        </DialogTitle>
                        <DialogDescription>
                            Order #{number} has been recorded.
                        </DialogDescription>
                    </DialogHeader>
                </div>
                <div className="flex flex-col gap-2 rounded-md border bg-muted/50 px-4 py-3">
                    {customerName && <Row label="Customer">{customerName}</Row>}
                    <Row label="Items">{itemCount}</Row>
                    <div className="flex items-center justify-between gap-4">
                        <span className="font-medium">Total</span>
                        <span className="text-xl font-semibold tabular-nums">
                            <MoneyText value={total} />
                        </span>
                    </div>
                    {cashReceived !== null && (
                        <Row label="Cash received">
                            <MoneyText value={cashReceived} />
                        </Row>
                    )}
                </div>
                {change > 0 && (
                    <div
                        role="status"
                        className="flex items-center justify-between gap-4 rounded-md bg-primary/10 px-4 py-3 text-primary"
                    >
                        <span className="font-medium">Change due</span>
                        <span className="text-2xl font-semibold tabular-nums">
                            <MoneyText value={change} />
                        </span>
                    </div>
                )}
                <DialogFooter>
                    <Button onClick={onNewSale} size="xl">
                        <Plus data-icon="inline-start" />
                        New sale
                    </Button>
                    <Button
                        variant="outline"
                        size="xl"
                        render={<Link href={`/admin/orders/${number}`} />}
                    >
                        View order
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
