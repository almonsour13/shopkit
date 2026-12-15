// order-summary-card.tsx
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { MoneyText } from "@/shared/components/money-text";

export default function OrderSummaryCard({
    products,
    units,
    total,
}: {
    products: number;
    units: number;
    total: number;
}) {
    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Total
                    </p>
                    <p className="text-3xl font-semibold tabular-nums tracking-tight">
                        <MoneyText value={total} />
                    </p>
                </div>

                <dl className="divide-y border-t text-sm">
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="text-muted-foreground">Products</dt>
                        <dd className="font-medium tabular-nums">{products}</dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2.5 pb-0">
                        <dt className="text-muted-foreground">Units</dt>
                        <dd className="font-medium tabular-nums">{units}</dd>
                    </div>
                </dl>
            </CardContent>
        </Card>
    );
}
