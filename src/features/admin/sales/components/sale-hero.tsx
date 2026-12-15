import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { DateText } from "@/shared/components/date-text";
import type { AdminSaleDetails, SaleAction, SaleState } from "@/features/admin/sales/types";

const SALE_STATE_LABELS: Record<SaleState, string> = {
    COMPLETED: "Completed",
    RETURNED: "Returned",
    VOIDED: "Voided",
};

type SaleHeroProps = {
    sale: AdminSaleDetails;
    onAction: (action: SaleAction) => void;
};

export default function SaleHero({ sale, onAction }: SaleHeroProps) {
    const canReverse = sale.saleState === "COMPLETED" && sale.source === "WALK_IN";
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-2">
                <Badge variant={sale.saleState === "VOIDED" ? "destructive" : "secondary"}>
                    {SALE_STATE_LABELS[sale.saleState]}
                </Badge>
                <h2 className="text-3xl font-semibold tabular-nums tracking-tight">Sale #{sale.number}</h2>
                <p className="text-sm text-muted-foreground">Recorded <DateText value={sale.createdAt} /></p>
            </div>
            {canReverse && (
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => onAction("VOID")}>
                        Void sale
                    </Button>
                    <Button onClick={() => onAction("RETURN")}>Return sale</Button>
                </div>
            )}
        </div>
    );
}
