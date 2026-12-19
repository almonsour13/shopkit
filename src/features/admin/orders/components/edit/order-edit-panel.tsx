"use client";

import OrderEditFooter from "@/features/admin/orders/components/edit/order-edit-footer";
import OrderEditLineItem from "@/features/admin/orders/components/edit/order-edit-line-item";
import OrderCustomerFields from "@/features/admin/orders/components/shared/order-customer-fields";
import {
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
} from "@/features/admin/orders/constants";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import type { OrderEditLine } from "@/features/admin/orders/lib/order-edit";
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
import { ShoppingCart, UserRound } from "lucide-react";

type OrderEditPanelProps = {
    order: AdminOrderDetails;
    lines: OrderEditLine[];
    summary: { count: number; total: number; items: number };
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
    summary,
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
    return (
        <Card className="gap-0 overflow-hidden p-0">
            <CardHeader className="border-b p-4">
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

            <CardContent className="flex flex-col gap-0 p-0">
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
                                disabled={isSaving}
                                onQuantityChange={onQuantityChange}
                                onRemove={onRemoveLine}
                            />
                        ))}
                    </ul>
                )}

                <div className="border-t p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                        <UserRound className="size-4" aria-hidden />
                        Customer details
                    </div>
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
                </div>
            </CardContent>

            <OrderEditFooter
                summary={summary}
                hasChanges={hasChanges}
                isSaving={isSaving}
                error={error}
                onCancel={onCancel}
            />
        </Card>
    );
}
