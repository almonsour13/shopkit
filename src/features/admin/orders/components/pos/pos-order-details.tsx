"use client";

import OrderCustomerFields from "@/features/admin/orders/components/shared/order-customer-fields";
import { Button } from "@/shared/components/ui/button";
import { ChevronDown, UserRound } from "lucide-react";
import { useState } from "react";

type PosOrderDetailsProps = {
    customerName: string;
    note: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
};

// The customer name and note fields sit behind a toggle so the cart stays
// short, and open by default when a value is already filled in.
export default function PosOrderDetails({
    customerName,
    note,
    onCustomerNameChange,
    onNoteChange,
}: PosOrderDetailsProps) {
    const [open, setOpen] = useState(Boolean(customerName || note));
    const summary = customerName.trim() || (note.trim() ? "Note added" : "");

    return (
        <div className="border-t p-4">
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-mx-2 w-[calc(100%+1rem)] justify-between"
                aria-expanded={open}
                aria-controls="pos-order-details"
                onClick={() => setOpen((value) => !value)}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <UserRound aria-hidden />
                    <span className="truncate">
                        {summary || "Customer name or note"}
                    </span>
                    {!summary && (
                        <span className="font-normal text-muted-foreground">
                            (optional)
                        </span>
                    )}
                </span>
                <ChevronDown
                    aria-hidden
                    className={
                        open
                            ? "rotate-180 transition-transform"
                            : "transition-transform"
                    }
                />
            </Button>
            {open && (
                <OrderCustomerFields
                    id="pos-order-details"
                    idPrefix="pos"
                    className="mt-3 gap-3"
                    customerName={customerName}
                    note={note}
                    noteRows={2}
                    onCustomerNameChange={onCustomerNameChange}
                    onNoteChange={onNoteChange}
                />
            )}
        </div>
    );
}
