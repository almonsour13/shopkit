import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import { cn } from "@/shared/lib/utils";
import { ArrowRight } from "lucide-react";

type OrderStockImpactListProps = {
    items: NonNullable<AdminOrderDetails["items"]>;
};

export default function OrderStockImpactList({ items }: OrderStockImpactListProps) {
    return (
        <div className="flex flex-col gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Stock after approval
            </p>
            <ul className="max-h-60 divide-y overflow-y-auto rounded-lg border text-sm">
                {items.map((item) => {
                    const available = item.product?.stocks ?? 0;
                    const short = !item.product || available < item.quantity;
                    return (
                        <li
                            key={item.id}
                            className={cn(
                                "flex items-center justify-between gap-3 px-3 py-3",
                                short && "bg-destructive/5",
                            )}
                        >
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {item.productName}
                                    {item.variantLabel &&
                                        item.variantLabel !== "Default" && (
                                            <span className="ml-1 font-normal text-muted-foreground">
                                                ({item.variantLabel})
                                            </span>
                                        )}
                                </p>
                                <p className="text-xs tabular-nums text-muted-foreground">
                                    Ordering {item.quantity}
                                </p>
                            </div>
                            {item.product ? (
                                <span
                                    className={cn(
                                        "flex shrink-0 items-center gap-2 tabular-nums",
                                        short ? "font-semibold text-destructive" : "text-muted-foreground",
                                    )}
                                >
                                    {available}
                                    <ArrowRight className="size-3.5" aria-hidden />
                                    <span className={cn("font-semibold", !short && "text-foreground")}>
                                        {available - item.quantity}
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
    );
}
