import type {
    AdminSaleDetails,
    SaleAction,
} from "@/features/admin/sales/types";
import { DateText } from "@/shared/components/date-text";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import {
    SALE_ACTION_ORDER,
    ONLINE_SALE_ACTIONS_NOTE,
    SALE_ACTIONS,
    SALE_STATE_BADGE_VARIANT,
    SALE_STATE_HINTS,
    SALE_STATE_LABELS,
} from "@/features/admin/sales/constants";

type SaleHeroProps = {
    sale: AdminSaleDetails;
    onAction: (action: SaleAction) => void;
    canManage: boolean;
};

export default function SaleHero({ sale, onAction, canManage }: SaleHeroProps) {
    const actions =
        canManage && sale.saleState === "COMPLETED" && sale.source === "WALK_IN"
            ? SALE_ACTION_ORDER
            : [];
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-2">
                <Badge variant={SALE_STATE_BADGE_VARIANT[sale.saleState]}>
                    {SALE_STATE_LABELS[sale.saleState]}
                </Badge>
                <h2 className="text-3xl font-semibold tabular-nums tracking-tight">
                    Sale #{sale.number}
                </h2>
                <p className="max-w-prose text-sm leading-relaxed text-foreground/80">
                    {SALE_STATE_HINTS[sale.saleState]}
                </p>
                {sale.saleState === "COMPLETED" && sale.source === "ONLINE" && (
                    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                        {ONLINE_SALE_ACTIONS_NOTE}
                    </p>
                )}
                <p className="text-sm text-muted-foreground">
                    Recorded <DateText value={sale.createdAt} />
                </p>
            </div>
            {actions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {actions.map((action) => (
                        <Button
                            key={action}
                            size="lg"
                            variant="outline"
                            className={cn(
                                SALE_ACTIONS[action].destructive &&
                                    "text-destructive hover:text-destructive",
                            )}
                            onClick={() => onAction(action)}
                        >
                            {SALE_ACTIONS[action].label}
                        </Button>
                    ))}
                </div>
            )}
        </div>
    );
}
