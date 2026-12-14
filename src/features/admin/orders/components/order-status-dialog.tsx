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
import { errorMessage } from "@/shared/lib/api";
import { cn } from "@/shared/lib/utils";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ORDER_ACTIONS, type OrderStatus } from "../constants";
import type { AdminOrderDetails } from "../hooks/use-admin-order-details";
import { useUpdateOrderStatus } from "../hooks/use-update-order-status";

type Props = {
    order: AdminOrderDetails;
    target: OrderStatus | null; // null = closed
    onClose: () => void;
};

export default function OrderStatusDialog({ order, target, onClose }: Props) {
    const update = useUpdateOrderStatus();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (target) {
            setError(null);
            update.reset();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [target]);

    const action = target ? ORDER_ACTIONS[target] : undefined;
    if (!target || !action) return null;

    const items = order.items ?? [];

    // Approving needs enough stock for every line
    const shortages =
        target === "APPROVED"
            ? items.filter((i) => !i.product || i.product.stocks < i.quantity)
            : [];
    const blocked = shortages.length > 0;

    const onConfirm = async () => {
        setError(null);
        try {
            await update.mutateAsync({ number: order.number, status: target });
            onClose();
        } catch (e) {
            setError(errorMessage(e));
        }
    };

    return (
        <Dialog
            open
            onOpenChange={(open) => !open && !update.isPending && onClose()}
        >
            <DialogContent className="gap-5 sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-xl tracking-tight">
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
                    <div className="space-y-2">
                        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            Stock after approval
                        </p>
                        <ul className="max-h-60 divide-y overflow-y-auto rounded-lg border text-sm">
                            {items.map((i) => {
                                const available = i.product?.stocks ?? 0;
                                const short =
                                    !i.product || available < i.quantity;
                                return (
                                    <li
                                        key={i.id}
                                        className={cn(
                                            "flex items-center justify-between gap-3 px-3 py-2.5",
                                            short && "bg-destructive/5",
                                        )}
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-medium">
                                                {i.productName}
                                            </p>
                                            <p className="text-xs tabular-nums text-muted-foreground">
                                                Ordering {i.quantity}
                                            </p>
                                        </div>
                                        {i.product ? (
                                            <span
                                                className={cn(
                                                    "flex shrink-0 items-center gap-1.5 tabular-nums",
                                                    short
                                                        ? "font-semibold text-destructive"
                                                        : "text-muted-foreground",
                                                )}
                                            >
                                                {available}
                                                <ArrowRight
                                                    className="size-3.5"
                                                    aria-hidden
                                                />
                                                <span
                                                    className={cn(
                                                        "font-semibold",
                                                        !short &&
                                                            "text-foreground",
                                                    )}
                                                >
                                                    {available - i.quantity}
                                                </span>
                                            </span>
                                        ) : (
                                            <span className="shrink-0 text-xs font-medium text-destructive">
                                                Product removed
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}

                {(blocked || error) && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                        <AlertCircle
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden
                        />
                        <div className="space-y-1 font-medium">
                            {blocked && (
                                <p>
                                    Not enough stock for{" "}
                                    {shortages
                                        .map((s) => s.productName)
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
                        size="2xl"
                        onClick={onClose}
                    >
                        Keep as is
                    </Button>
                    <Button
                        type="button"
                        variant={action.destructive ? "destructive" : "default"}
                        disabled={update.isPending || blocked}
                        onClick={onConfirm}
                        size="2xl"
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
