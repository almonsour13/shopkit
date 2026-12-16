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

type PosSaleSuccessProps = {
    number: number;
    total: number;
    onNewSale: () => void;
};

export default function PosSaleSuccess({
    number,
    total,
    onNewSale,
}: PosSaleSuccessProps) {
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
                <div className="flex items-center justify-between rounded-md border bg-muted/50 px-4 py-3">
                    <span className="font-medium">Total</span>
                    <span className="text-xl font-semibold tabular-nums">
                        <MoneyText value={total} />
                    </span>
                </div>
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
