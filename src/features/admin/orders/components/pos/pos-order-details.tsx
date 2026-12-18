"use client";

import { Button } from "@/shared/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import { ChevronDown, UserRound } from "lucide-react";
import { useState } from "react";

type PosOrderDetailsProps = {
    customerName: string;
    note: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
};

// New: the customer name and note fields used to be rendered inside a
// container that was always hidden, so a cashier could not reach them even
// though the sale API accepts both. They sit behind a toggle so the cart stays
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
                    className={open ? "rotate-180 transition-transform" : "transition-transform"}
                />
            </Button>
            {open && (
                <FieldGroup id="pos-order-details" className="mt-3 gap-3">
                    <Field>
                        <FieldLabel htmlFor="pos-customer-name">
                            Customer name
                        </FieldLabel>
                        <Input
                            id="pos-customer-name"
                            autoComplete="off"
                            maxLength={100}
                            value={customerName}
                            onChange={(event) =>
                                onCustomerNameChange(event.target.value)
                            }
                        />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="pos-order-note">Note</FieldLabel>
                        <Textarea
                            id="pos-order-note"
                            rows={2}
                            maxLength={500}
                            value={note}
                            onChange={(event) =>
                                onNoteChange(event.target.value)
                            }
                        />
                    </Field>
                </FieldGroup>
            )}
        </div>
    );
}
