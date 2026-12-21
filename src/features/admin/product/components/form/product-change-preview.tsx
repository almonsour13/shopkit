"use client";

import { useAdminCategories } from "@/features/admin/category/hooks/use-admin-categories";
import { STATUS_STYLES } from "@/features/admin/product/constants";
import { Badge } from "@/shared/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { MoneyText } from "@/shared/components/money-text";
import type { AdminProduct, ProductStatus } from "@/shared/types/product";
import { useFormContext, useWatch } from "react-hook-form";
import type { ProductFormInput } from "@/features/admin/product/schema";

type ProductChangePreviewProps = {
    currentProduct?: AdminProduct;
};

type SnapshotProps = {
    label: string;
    exists: boolean;
    name?: string;
    category?: string;
    status?: ProductStatus;
    price?: number | null;
    cost?: number | null;
};

function Snapshot({
    label,
    exists,
    name,
    category,
    status,
    price,
    cost,
}: SnapshotProps) {
    const validPrice = typeof price === "number" && Number.isFinite(price) && price > 0;
    const validCost = typeof cost === "number" && Number.isFinite(cost) && cost >= 0;
    const profit = validPrice && validCost ? price - cost : null;
    const margin = profit !== null && validPrice ? (profit / price) * 100 : null;
    const visibility =
        status === "ACTIVE"
            ? "Visible and purchasable"
            : status === "ARCHIVED"
              ? "Hidden and archived"
              : "Hidden until published";

    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-lg border p-4" aria-label={label}>
            <div className="flex flex-col gap-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
                {exists ? (
                    <>
                        <p className="truncate text-lg font-semibold">{name || "Untitled product"}</p>
                        <Badge variant="outline" className="w-fit">
                            {category || "No category"}
                        </Badge>
                    </>
                ) : (
                    <p className="text-sm text-muted-foreground">No saved product yet</p>
                )}
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-4 text-sm">
                <div className="col-span-2 flex flex-col items-start gap-1">
                    <dt className="text-muted-foreground">Store visibility</dt>
                    {exists && status ? (
                        <Badge variant="outline" className={STATUS_STYLES[status]}>
                            {visibility}
                        </Badge>
                    ) : (
                        <dd className="text-muted-foreground">—</dd>
                    )}
                </div>
                <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Customer price</dt>
                    <dd className="font-medium tabular-nums">
                        {validPrice ? <MoneyText value={price} /> : "—"}
                    </dd>
                </div>
                <div className="flex flex-col gap-1">
                    <dt className="text-muted-foreground">Profit per unit</dt>
                    <dd className="font-medium tabular-nums">
                        {profit !== null ? <MoneyText value={profit} /> : "—"}
                    </dd>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                    <dt className="text-muted-foreground">Gross margin</dt>
                    <dd className="font-medium tabular-nums">
                        {margin !== null ? `${margin.toFixed(1)}%` : "—"}
                    </dd>
                </div>
            </dl>
        </section>
    );
}

export default function ProductChangePreview({
    currentProduct,
}: ProductChangePreviewProps) {
    const { control } = useFormContext<ProductFormInput>();
    const values = useWatch({ control });
    const { data: categories } = useAdminCategories();
    const variants = values.variants ?? [];
    const variantPrices = variants
        .map((variant) => String(variant?.price ?? "").trim())
        .filter((text) => text !== "")
        .map((text) => Number(text))
        .filter((value) => Number.isFinite(value) && value > 0);
    const price = variantPrices.length > 0 ? Math.min(...variantPrices) : null;
    const costInput = String(variants[0]?.costPrice ?? "").trim();
    const cost = costInput === "" ? null : Number(costInput);
    const category = categories?.find((item) => item.id === values.categoryId)?.name;

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Change preview</CardTitle>
                <CardDescription>
                    Compare saved details with the storefront and margin impact after saving. Cost and margin are admin-only.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2" aria-live="polite">
                <Snapshot
                    label="Current"
                    exists={Boolean(currentProduct)}
                    name={currentProduct?.name}
                    category={currentProduct?.category?.name ?? "No category"}
                    status={currentProduct?.status}
                    price={currentProduct?.price}
                    cost={currentProduct?.costPrice}
                />
                <Snapshot
                    label="After save"
                    exists
                    name={values.name}
                    category={category ?? (values.categoryId ? "Loading category…" : "No category")}
                    status={values.status}
                    price={price}
                    cost={cost}
                />
            </CardContent>
        </Card>
    );
}
