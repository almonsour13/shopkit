"use client";

import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";

type PosClearDialogProps = {
    open: boolean;
    itemCount: number;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
};

// New: replaces two stacked window.confirm prompts (the Clear button asked once
// itself and then asked again inside the clear handler).
export default function PosClearDialog({
    open,
    itemCount,
    onOpenChange,
    onConfirm,
}: PosClearDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Clear this order?</DialogTitle>
                    <DialogDescription>
                        This removes {itemCount}{" "}
                        {itemCount === 1 ? "item" : "items"} and the customer
                        details. It can&apos;t be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        variant="outline"
                        size="xl"
                        onClick={() => onOpenChange(false)}
                    >
                        Keep order
                    </Button>
                    <Button
                        variant="destructive"
                        size="xl"
                        onClick={() => {
                            onConfirm();
                            onOpenChange(false);
                        }}
                    >
                        Clear order
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
