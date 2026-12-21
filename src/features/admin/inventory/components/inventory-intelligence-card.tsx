"use client";

import DashboardCard from "@/shared/components/dashboard-card";
import { useInventoryIntelligence } from "@/features/admin/inventory/hooks/use-inventory-intelligence";
import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import { useHasPermission } from "@/features/auth";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { PackagePlus } from "lucide-react";
import { useState } from "react";

const VISIBLE = 5;
const URGENT_DAYS = 7;

function formatCover(stocks: number, days: number) {
    if (stocks <= 0) return "Out of stock";
    if (days < 1) return "Under 1 day left";
    return `About ${Math.floor(days)} ${Math.floor(days) === 1 ? "day" : "days"} left`;
}

export default function InventoryIntelligenceCard() {
    const canManage = useHasPermission("inventory.manage");
    const query = useInventoryIntelligence();
    const [selected, setSelected] = useState<
        NonNullable<typeof query.data>["data"][number] | null
    >(null);
    const items = query.data?.data ?? [];
    const meta = query.data?.meta;

    return (
        <DashboardCard
            title="Restock suggestions"
            query={query}
            controls={
                meta ? (
                    <span className="text-sm text-muted-foreground">
                        Based on the last {meta.lookbackDays} days of sales
                    </span>
                ) : undefined
            }
            empty={
                query.data &&
                items.length === 0 &&
                `No active product is projected to run out within ${meta?.targetCoverageDays ?? 30} days.`
            }
        >
            <ul className="divide-y">
                {items.slice(0, VISIBLE).map((item) => {
                    const urgent = item.stocks <= 0 || item.daysOfStock <= URGENT_DAYS;

                    return (
                        <li
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <p className="truncate font-medium">{item.name}</p>
                                <p className="text-xs text-muted-foreground">
                                    <span className="font-mono">{item.sku}</span>{" "}
                                    · {item.averageDailySales.toFixed(2)} sold per day
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-3 text-right">
                                <div>
                                    <p className="text-sm font-semibold tabular-nums">
                                        +{item.recommendedRestock} units
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatCover(item.stocks, item.daysOfStock)}
                                    </p>
                                </div>
                                {urgent && (
                                    <Badge variant="destructive">Urgent</Badge>
                                )}
                                {canManage && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            urgent ? "default" : "outline"
                                        }
                                        onClick={() => setSelected(item)}
                                        aria-label={`Add stock for ${item.name}`}
                                    >
                                        <PackagePlus
                                            data-icon="inline-start"
                                            aria-hidden
                                        />
                                        Add stock
                                    </Button>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>
            {items.length > VISIBLE && (
                <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
                    Showing {VISIBLE} of {items.length} products. Suggested
                    quantities cover {meta?.targetCoverageDays ?? 30} days of sales.
                </p>
            )}
            {canManage && selected && (
                <AddStockDialog
                    product={{
                        id: selected.productId,
                        name: selected.productName,
                        stocks: selected.stocks,
                        lowStockAt: selected.lowStockAt,
                    }}
                    variantId={selected.variantId}
                    variantLabel={selected.variantLabel}
                    suggestedQuantity={selected.recommendedRestock}
                    open
                    onOpenChange={(open) => !open && setSelected(null)}
                />
            )}
        </DashboardCard>
    );
}
