// order-hero.tsx
import { Badge } from "@/shared/components/ui/badge";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { DateText } from "@/shared/components/date-text";
import { cn } from "@/shared/lib/utils";
import {
    isOrderEditable,
    ORDER_ACTIONS,
    ORDER_STATUS_HINTS,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
    ORDER_TRANSITIONS,
    type OrderStatus,
} from "@/features/admin/orders/constants";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { Pencil } from "lucide-react";
import Link from "next/link";

const PRIMARY: OrderStatus[] = ["APPROVED", "COMPLETED"];
const NEGATIVE: OrderStatus[] = ["REJECTED", "CANCELLED"];

type OrderHeroProps = {
    order: AdminOrderDetails;
    onAction: (status: OrderStatus) => void;
    canManage: boolean;
};

export default function OrderHero({
    order,
    onAction,
    canManage,
}: OrderHeroProps) {
    const actions = ORDER_TRANSITIONS[order.status];

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-2">
                <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                </Badge>
                <h2 className="text-3xl font-semibold tabular-nums tracking-tight">
                    Order #{order.number}
                </h2>
                <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                    <p>
                        Placed <DateText value={order.createdAt} />
                    </p>
                    <p>
                        Last updated <DateText value={order.updatedAt} />
                    </p>
                </div>
                <p className="max-w-prose text-sm">
                    {ORDER_STATUS_HINTS[order.status]}
                </p>
            </div>

            {canManage &&
                (actions.length > 0 || isOrderEditable(order.status)) && (
                <div className="flex flex-wrap gap-2">
                    {isOrderEditable(order.status) && (
                        <Link
                            href={`/admin/orders/${order.number}/edit`}
                            className={buttonVariants({
                                variant: "outline",
                                size: "lg",
                            })}
                        >
                            <Pencil className="size-4" aria-hidden />
                            Edit order
                        </Link>
                    )}
                    {[...actions]
                        .sort(
                            (a, b) =>
                                Number(PRIMARY.includes(b)) -
                                Number(PRIMARY.includes(a)),
                        )
                        .map((s) => (
                            <Button
                                key={s}
                                size="lg"
                                variant={
                                    PRIMARY.includes(s) ? "default" : "outline"
                                }
                                className={cn(
                                    NEGATIVE.includes(s) &&
                                        "text-destructive hover:text-destructive",
                                )}
                                onClick={() => onAction(s)}
                            >
                                {ORDER_ACTIONS[s]?.label}
                            </Button>
                        ))}
                </div>
            )}
        </div>
    );
}
