"use client";

import OrderEditFooter from "@/features/admin/orders/components/edit/order-edit-footer";
import OrderEditLineItem from "@/features/admin/orders/components/edit/order-edit-line-item";
import OrderCustomerFields from "@/features/admin/orders/components/shared/order-customer-fields";
import OrderDetailsDisclosure from "@/features/admin/orders/components/shared/order-details-disclosure";
import {
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
} from "@/features/admin/orders/constants";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import type {
    OrderEditChangeSummary,
    OrderEditLine,
} from "@/features/admin/orders/lib/order-edit";
import { StatusPanel } from "@/shared/components/status-panel";
import { Badge } from "@/shared/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";
import { ShoppingCart } from "lucide-react";

type OrderEditPanelProps = {
    order: AdminOrderDetails;
    lines: OrderEditLine[];
    originalQuantities: Map<string, number>;
    summary: { count: number; total: number; items: number };
    changes: OrderEditChangeSummary;
    customerName: string;
    customerContact: string;
    note: string;
    hasChanges: boolean;
    isSaving: boolean;
    error: string | null;
    onCustomerNameChange: (value: string) => void;
    onCustomerContactChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onQuantityChange: (key: string, quantity: number) => void;
    onRemoveLine: (key: string) => void;
    onCancel: () => void;
};

export default function OrderEditPanel({
    order,
    lines,
    originalQuantities,
    summary,
    changes,
    customerName,
    customerContact,
    note,
    hasChanges,
    isSaving,
    error,
    onCustomerNameChange,
    onCustomerContactChange,
    onNoteChange,
    onQuantityChange,
    onRemoveLine,
    onCancel,
}: OrderEditPanelProps) {
    const detailsSummary =
        [
            customerName.trim(),
            customerContact.trim(),
            note.trim() ? "Note added" : "",
        ]
            .filter(Boolean)
            .join(" · ") || "None yet";
    const hasDetails = Boolean(
        customerName.trim() || customerContact.trim() || note.trim(),
    );

    return (
        <Card className="flex max-h-[70svh] flex-col gap-0 overflow-hidden p-0 lg:h-full lg:max-h-none">
            <CardHeader className="shrink-0 border-b p-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                        <CardTitle className="text-base">
                            Order #{order.number}
                        </CardTitle>
                        <CardDescription>
                            Edit items and customer details before approval.
                        </CardDescription>
                    </div>
                    <Badge
                        className={cn(
                            "shrink-0",
                            ORDER_STATUS_STYLES[order.status],
                        )}
                    >
                        {ORDER_STATUS_LABELS[order.status]}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 flex-col gap-0 overflow-y-auto p-0">
                {lines.length === 0 ? (
                    <StatusPanel
                        icon={ShoppingCart}
                        title="No items in this order"
                        description="Add at least one product from the catalog to save changes."
                        variant="plain"
                        className="min-h-48 p-6"
                    />
                ) : (
                    <ul className="divide-y">
                        {lines.map((line) => (
                            <OrderEditLineItem
                                key={line.key}
                                line={line}
                                originalQuantity={originalQuantities.get(
                                    line.key,
                                )}
                                disabled={isSaving}
                                onQuantityChange={onQuantityChange}
                                onRemove={onRemoveLine}
                            />
                        ))}
                    </ul>
                )}

                <OrderDetailsDisclosure
                    id="edit-order-details"
                    label="Customer details"
                    summary={detailsSummary}
                    defaultOpen={hasDetails}
                >
                    <OrderCustomerFields
                        idPrefix="edit-order"
                        customerName={customerName}
                        customerContact={customerContact}
                        note={note}
                        disabled={isSaving}
                        notePlaceholder="Delivery or pickup notes"
                        onCustomerNameChange={onCustomerNameChange}
                        onCustomerContactChange={onCustomerContactChange}
                        onNoteChange={onNoteChange}
                    />
                </OrderDetailsDisclosure>
            </CardContent>

            <OrderEditFooter
                summary={summary}
                changes={changes}
                hasChanges={hasChanges}
                isSaving={isSaving}
                error={error}
                onCancel={onCancel}
            />
        </Card>
    );
}
