"use client";

import OrderStockImpactList from "@/features/admin/orders/components/order-stock-impact-list";
import {
    ORDER_ACTIONS,
    type OrderStatus,
} from "@/features/admin/orders/constants";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { useUpdateOrderStatus } from "@/features/admin/orders/hooks/use-update-order-status";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { Textarea } from "@/shared/components/ui/textarea";
import { errorMessage } from "@/shared/lib/api";
import { AlertCircle, Loader2 } from "lucide-react";
import { useState } from "react";

type Props = {
    order: AdminOrderDetails;
    target: OrderStatus | null;
    onClose: () => void;
};

export default function OrderStatusDialog(props: Props) {
    if (!props.target) return null;

    // Remount when the target changes so the reason and error start empty.
    return (
        <OrderStatusDialogContent
            key={props.target}
            {...props}
            target={props.target}
        />
    );
}

function OrderStatusDialogContent({
    order,
    target,
    onClose,
}: Omit<Props, "target"> & { target: OrderStatus }) {
    const update = useUpdateOrderStatus();
    const [error, setError] = useState<string | null>(null);
    const [rejectionReason, setRejectionReason] = useState("");

    const action = ORDER_ACTIONS[target];
    if (!action) return null;

    const items = order.items ?? [];
    const shortages =
        target === "APPROVED"
            ? items.filter(
                  (item) =>
                      !item.product || item.product.stocks < item.quantity,
              )
            : [];
    const blocked = shortages.length > 0;

    const onConfirm = async () => {
        setError(null);
        try {
            await update.mutateAsync({
                number: order.number,
                status: target,
                ...(target === "REJECTED" && {
                    rejectionReason: rejectionReason.trim(),
                }),
            });
            onClose();
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !update.isPending && onClose()}
        >
            <DialogContent className="gap-5 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-lg tracking-tight">
                        {action.title}
                    </DialogTitle>
                    <DialogDescription>
                        <span className="font-medium tabular-nums text-foreground">
                            Order #{order.number}
                        </span>
                        . {action.description}
                    </DialogDescription>
                </DialogHeader>

                {target === "APPROVED" && (
                    <OrderStockImpactList items={items} />
                )}

                {target === "REJECTED" && (
                    <div className="flex flex-col gap-2">
                        <label
                            htmlFor="order-rejection-reason"
                            className="text-sm font-medium"
                        >
                            Rejection reason{" "}
                            <span className="text-muted-foreground">
                                (optional)
                            </span>
                        </label>
                        <Textarea
                            id="order-rejection-reason"
                            value={rejectionReason}
                            onChange={(event) =>
                                setRejectionReason(event.target.value)
                            }
                            maxLength={300}
                            placeholder="Explain why this order is being rejected..."
                            disabled={update.isPending}
                        />
                        <p className="text-xs text-muted-foreground">
                            {rejectionReason.length}/300 characters
                        </p>
                    </div>
                )}

                {(blocked || error) && (
                    <div
                        role="alert"
                        className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                        <AlertCircle
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden
                        />
                        <div className="flex flex-col gap-1 font-medium">
                            {blocked && (
                                <p>
                                    Not enough stock for{" "}
                                    {shortages
                                        .map((item) => item.productName)
                                        .join(", ")}
                                    . Add stock first, then approve.
                                </p>
                            )}
                            {error && <p>{error}</p>}
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={update.isPending}
                        size="xl"
                        onClick={onClose}
                    >
                        Keep as is
                    </Button>
                    <Button
                        type="button"
                        variant={action.destructive ? "destructive" : "default"}
                        disabled={update.isPending || blocked}
                        onClick={onConfirm}
                        size="xl"
                    >
                        {update.isPending && (
                            <Loader2
                                className="size-4 animate-spin"
                                aria-hidden
                            />
                        )}
                        {update.isPending ? "Saving..." : action.confirm}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
