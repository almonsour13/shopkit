"use client";

import { printReceipt } from "@/features/admin/orders/lib/print-receipt";
import type { SaleReceipt } from "@/features/admin/orders/lib/pos-receipt";
import { Button } from "@/shared/components/ui/button";
import { Printer } from "lucide-react";
import { toast } from "sonner";

type PosPrintReceiptButtonProps = {
    receipt: SaleReceipt;
};

// New, not rendered anywhere yet (no printer to test with). Add it to the
// footer of pos-sale-success-dialog.tsx when a printer is available.
export default function PosPrintReceiptButton({
    receipt,
}: PosPrintReceiptButtonProps) {
    return (
        <Button
            type="button"
            variant="outline"
            size="xl"
            onClick={() => {
                try {
                    printReceipt(receipt);
                } catch {
                    toast.error("Couldn't open the print dialog", {
                        id: "pos-receipt-print",
                    });
                }
            }}
        >
            <Printer data-icon="inline-start" />
            Print receipt
        </Button>
    );
}
