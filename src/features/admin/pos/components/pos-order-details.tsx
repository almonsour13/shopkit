"use client";

import OrderCustomerFields from "@/features/admin/orders/components/shared/order-customer-fields";
import OrderDetailsDisclosure from "@/features/admin/orders/components/shared/order-details-disclosure";

type PosOrderDetailsProps = {
    customerName: string;
    note: string;
    onCustomerNameChange: (value: string) => void;
    onNoteChange: (value: string) => void;
};

// The customer name and note fields open in a dialog so the cart stays short;
// the button shows what has been filled in so far.
export default function PosOrderDetails({
    customerName,
    note,
    onCustomerNameChange,
    onNoteChange,
}: PosOrderDetailsProps) {
    const summary = customerName.trim() || (note.trim() ? "Note added" : "");

    return (
        <OrderDetailsDisclosure
            id="pos-order-details"
            label={summary || "Customer name or note"}
            title="Customer name or note"
            hint={summary ? undefined : "(optional)"}
            description="Add a customer name and a note for this sale."
        >
            <OrderCustomerFields
                idPrefix="pos"
                className="gap-3"
                customerName={customerName}
                note={note}
                noteRows={2}
                onCustomerNameChange={onCustomerNameChange}
                onNoteChange={onNoteChange}
            />
        </OrderDetailsDisclosure>
    );
}
