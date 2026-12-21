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
import { cn } from "@/shared/lib/utils";
import { ChevronRight, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";

type OrderDetailsDisclosureProps = {
    id: string;
    label: string;
    title?: string;
    summary?: string;
    hint?: string;
    description?: string;
    className?: string;
    children: ReactNode;
};

// Customer/note section shared by the POS cart and the edit panel. The trigger
// sits in the panel footer; the fields open in a dialog so the order list keeps
// its height. The values live in the parent form state, so closing the dialog
// keeps whatever was typed.
export default function OrderDetailsDisclosure({
    id,
    label,
    title,
    summary,
    hint,
    description = "Add a customer name and a note for this order.",
    className,
    children,
}: OrderDetailsDisclosureProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                type="button"
                variant="outline"
                size="lg"
                className={cn("w-full justify-between", className)}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen(true)}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <UserRound aria-hidden />
                    <span className="max-w-full shrink-0 truncate">
                        {label}
                    </span>
                    {summary && (
                        <span className="min-w-0 truncate font-normal text-muted-foreground">
                            {summary}
                        </span>
                    )}
                    {hint && (
                        <span className="shrink-0 font-normal text-muted-foreground">
                            {hint}
                        </span>
                    )}
                </span>
                <ChevronRight aria-hidden className="shrink-0" />
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent id={id} className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{title ?? label}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </DialogHeader>
                    {children}
                    <DialogFooter>
                        <Button
                            type="button"
                            size="xl"
                            onClick={() => setOpen(false)}
                        >
                            Done
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
