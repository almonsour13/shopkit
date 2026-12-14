// order-hero.tsx
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { dateFormat } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import {
    ORDER_ACTIONS,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_STYLES,
    ORDER_TRANSITIONS,
    type OrderStatus,
} from "../../constants";
import type { AdminOrderDetails } from "../../hooks/use-admin-order-details";

const PRIMARY: OrderStatus[] = ["APPROVED", "COMPLETED"];
const NEGATIVE: OrderStatus[] = ["REJECTED", "CANCELLED"];

export default function OrderHero({
    order,
    onAction,
}: {
    order: AdminOrderDetails;
    onAction: (status: OrderStatus) => void;
}) {
    const actions = ORDER_TRANSITIONS[order.status];

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
                <Badge className={cn(ORDER_STATUS_STYLES[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                </Badge>
                <h2 className="text-3xl font-semibold tabular-nums tracking-tight">
                    Order #{order.number}
                </h2>
                <p className="text-sm text-muted-foreground">
                    Placed {dateFormat.format(new Date(order.createdAt))}
                </p>
            </div>

            {actions.length > 0 && (
                <div className="flex flex-wrap gap-2">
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
