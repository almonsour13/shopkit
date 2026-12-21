"use client";

import AddStockDialog from "@/features/admin/product/components/add-stock-dialog";
import { useHasPermission } from "@/features/auth";
import StockAuditDialog from "@/features/admin/inventory/components/stock/stock-audit-dialog";
import { MoneyText } from "@/shared/components/money-text";
import { StockBar } from "@/shared/components/stock-bar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { getStockState, STOCK_STATE_STYLES } from "@/shared/lib/stock-state";
import { cn } from "@/shared/lib/utils";
import type { AdminProduct, AdminProductVariant } from "@/shared/types";
import { ClipboardCheck, PackagePlus } from "lucide-react";
import { useState } from "react";

type VariantsCardProps = {
    product: AdminProduct;
};

export default function VariantsCard({ product }: VariantsCardProps) {
    const canAdjustStock = useHasPermission("inventory.manage");
    const [stockVariant, setStockVariant] =
        useState<AdminProductVariant | null>(null);
    const [auditVariant, setAuditVariant] =
        useState<AdminProductVariant | null>(null);
    const variants = product.variants ?? [];

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Variants & inventory</CardTitle>
                <CardDescription>
                    {variants.length}{" "}
                    {variants.length === 1 ? "variant" : "variants"} ·{" "}
                    {product.stocks} units on hand
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col divide-y">
                {variants.length === 0 ? (
                    <p className="py-2 text-sm text-muted-foreground">
                        This product has no variants yet. Edit the product to add
                        one.
                    </p>
                ) : (
                    variants.map((variant) => {
                        const state = getStockState(
                            variant.stocks,
                            variant.lowStockAt,
                        );
                        const style = STOCK_STATE_STYLES[state];
                        const profit = variant.price - variant.costPrice;
                        const margin =
                            variant.price > 0
                                ? (profit / variant.price) * 100
                                : 0;
                        const isDefault = variant.label === "Default";

                        return (
                            <section
                                key={variant.id}
                                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0"
                                aria-label={`Variant ${variant.label}`}
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="flex min-w-0 flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-medium">
                                                {isDefault
                                                    ? "Default variant"
                                                    : variant.label}
                                            </h3>
                                            {!variant.isActive && (
                                                <Badge variant="outline">
                                                    Inactive
                                                </Badge>
                                            )}
                                            {style.label && (
                                                <Badge
                                                    variant="outline"
                                                    className={style.border}
                                                >
                                                    {style.label}
                                                </Badge>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            <span className="font-mono">
                                                {variant.sku}
                                            </span>
                                            {variant.options &&
                                                Object.entries(variant.options)
                                                    .map(
                                                        ([name, value]) =>
                                                            ` · ${name}: ${value}`,
                                                    )
                                                    .join("")}
                                        </p>
                                    </div>
                                    {canAdjustStock && (
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    setAuditVariant(variant)
                                                }
                                                aria-label={`Count stock for ${product.name} ${variant.label}`}
                                            >
                                                <ClipboardCheck
                                                    data-icon="inline-start"
                                                    aria-hidden
                                                />
                                                Count
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={
                                                    state === "ok"
                                                        ? "outline"
                                                        : "default"
                                                }
                                                onClick={() =>
                                                    setStockVariant(variant)
                                                }
                                                aria-label={`Add stock for ${product.name} ${variant.label}`}
                                            >
                                                <PackagePlus
                                                    data-icon="inline-start"
                                                    aria-hidden
                                                />
                                                Add stock
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Price
                                        </dt>
                                        <dd className="font-semibold tabular-nums">
                                            <MoneyText value={variant.price} />
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Cost
                                        </dt>
                                        <dd className="font-semibold tabular-nums">
                                            <MoneyText
                                                value={variant.costPrice}
                                            />
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Margin
                                        </dt>
                                        <dd
                                            className={cn(
                                                "font-semibold tabular-nums",
                                                profit < 0 &&
                                                    "text-destructive",
                                            )}
                                        >
                                            {margin.toFixed(1)}%
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            On hand
                                        </dt>
                                        <dd
                                            className={cn(
                                                "font-semibold tabular-nums",
                                                state !== "ok" && style.text,
                                            )}
                                        >
                                            {variant.stocks}
                                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                                                alert at {variant.lowStockAt}
                                            </span>
                                        </dd>
                                    </div>
                                </dl>

                                <StockBar
                                    stocks={variant.stocks}
                                    lowStockAt={variant.lowStockAt}
                                    label={`Stock level for ${product.name} ${variant.label}`}
                                    showThreshold
                                />
                            </section>
                        );
                    })
                )}
            </CardContent>

            {canAdjustStock && stockVariant && (
                <AddStockDialog
                    product={{
                        id: product.id,
                        name: product.name,
                        stocks: stockVariant.stocks,
                        lowStockAt: stockVariant.lowStockAt,
                    }}
                    variantId={stockVariant.id}
                    variantLabel={stockVariant.label}
                    open
                    onOpenChange={(open) => !open && setStockVariant(null)}
                />
            )}
            {canAdjustStock && auditVariant && (
                <StockAuditDialog
                    product={{
                        id: auditVariant.id,
                        targetId: product.id,
                        variantId: auditVariant.id,
                        variantLabel: auditVariant.label,
                        name: product.name,
                        sku: auditVariant.sku,
                        stocks: auditVariant.stocks,
                        lowStockAt: auditVariant.lowStockAt,
                    }}
                    open
                    onOpenChange={(open) => !open && setAuditVariant(null)}
                />
            )}
        </Card>
    );
}
