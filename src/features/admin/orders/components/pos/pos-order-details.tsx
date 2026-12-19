"use client";

import OrderCustomerFields from "@/features/admin/orders/components/shared/order-customer-fields";
import OrderDetailsDisclosure from "@/features/admin/orders/components/shared/order-details-disclosure";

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
    const summary = customerName.trim() || (note.trim() ? "Note added" : "");

    return (
        <OrderDetailsDisclosure
            id="pos-order-details"
            label={summary || "Customer name or note"}
            hint={summary ? undefined : "(optional)"}
            defaultOpen={Boolean(customerName || note)}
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
