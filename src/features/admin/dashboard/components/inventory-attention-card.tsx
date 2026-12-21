"use client";

import { AddStockDialog } from "@/features/admin/product";
import { useHasPermission } from "@/features/auth";
import { StockBar } from "@/shared/components/stock-bar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Boxes, PackagePlus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
    useInventoryAttention,
    type AttentionItem,
} from "@/features/admin/dashboard/hooks/use-inventory-attention";
import DashboardCard from "@/shared/components/dashboard-card"; // moved to shared

export default function InventoryAttentionCard() {
    const canManageStock = useHasPermission("inventory.manage");
    const canViewInventory = useHasPermission("inventory.view");
    const canViewProducts = useHasPermission("products.view");
    const query = useInventoryAttention();
    const [selected, setSelected] = useState<AttentionItem | null>(null);
    const items = useMemo(() => query.data ?? [], [query.data]);

    const counts = useMemo(() => {
        const out = items.filter((p) => p.stocks <= 0).length;
        return { out, low: items.length - out };
    }, [items]);

    return (
        <>
            <DashboardCard
                title="Needs restocking"
                action={
                    canViewInventory
                        ? { href: "/admin/inventory", label: "Open inventory" }
                        : undefined
                }
                query={query}
                empty={
                    items.length === 0 && (
                        <span className="flex items-center gap-3">
                            <Boxes
                                className="size-5 text-primary"
                                aria-hidden
                            />
                            All products are above their low-stock threshold.
                        </span>
                    )
                }
            >
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                        {counts.out > 0 && (
                            <Badge variant="destructive">
                                {counts.out} out of stock
                            </Badge>
                        )}
                        {counts.low > 0 && (
                            <Badge variant="secondary">
                                {counts.low} running low
                            </Badge>
                        )}
                    </div>

                    <ul className="divide-y">
                        {items.map((p) => {
                            const out = p.stocks <= 0;
                            return (
                                <li
                                    key={p.id}
                                    className="flex items-center gap-4 py-2.5 first:pt-0 last:pb-0"
                                >
                                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                        <div className="flex items-baseline justify-between gap-2">
                                            {canViewProducts ? (
                                                <Link
                                                    href={`/admin/products/${p.slug}`}
                                                    className="truncate font-medium hover:underline"
                                                >
                                                    {p.name}
                                                    {p.variantLabel &&
                                                        p.variantLabel !==
                                                            "Default" && (
                                                            <span className="ml-1 font-normal text-muted-foreground">
                                                                · {p.variantLabel}
                                                            </span>
                                                        )}
                                                </Link>
                                            ) : (
                                                <span className="truncate font-medium">
                                                    {p.name}
                                                </span>
                                            )}
                                            <span
                                                className={cn(
                                                    "shrink-0 text-sm tabular-nums",
                                                    out
                                                        ? "font-semibold text-destructive"
                                                        : "text-muted-foreground",
                                                )}
                                            >
                                                {out
                                                    ? "Out of stock"
                                                    : `${p.stocks} left`}
                                            </span>
                                        </div>
                                        <StockBar
                                            stocks={p.stocks}
                                            lowStockAt={p.lowStockAt}
                                            label={`Stock level for ${p.name}`}
                                        />
                                    </div>
                                    {canManageStock && (
                                        <Button
                                            variant={
                                                out ? "default" : "outline"
                                            }
                                            size="sm"
                                            className="shrink-0"
                                            onClick={() => setSelected(p)}
                                            aria-label={`Add stock for ${p.name}`}
                                        >
                                            <PackagePlus
                                                className="size-4"
                                                aria-hidden
                                            />
                                            Add stock
                                        </Button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </DashboardCard>

            {canManageStock && selected && (
                <AddStockDialog
                    product={{
                        id: selected.productId,
                        name: selected.name,
                        stocks: selected.stocks,
                        lowStockAt: selected.lowStockAt,
                    }}
                    variantId={selected.variantId}
                    variantLabel={selected.variantLabel}
                    open
                    onOpenChange={(open) => !open && setSelected(null)}
                />
            )}
        </>
    );
}
