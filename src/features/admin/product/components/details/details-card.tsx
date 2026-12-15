// details-card.tsx
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { DateText } from "@/shared/components/date-text";
import type { ReactNode } from "react";
import type { AdminProduct } from "@/shared/types";

type DetailsCardProps = {
    product: AdminProduct;
};

export default function DetailsCard({ product }: DetailsCardProps) {
    const rows: { label: string; value: ReactNode }[] = [
        { label: "Category", value: product.category?.name ?? "—" },
        { label: "Created by", value: product.createdBy?.name ?? "—" },
        {
            label: "Created",
            value: <DateText value={product.createdAt} />,
        },
        {
            label: "Last updated",
            value: <DateText value={product.updatedAt} />,
        },
    ];

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        SKU
                    </p>
                    <p className="w-fit break-all rounded-md bg-muted px-3 py-1 font-mono text-base font-semibold">
                        {product.sku}
                    </p>
                </div>

                <dl className="divide-y border-t text-sm">
                    {rows.map((row) => (
                        <div
                            key={row.label}
                            className="flex items-baseline justify-between gap-4 py-3"
                        >
                            <dt className="shrink-0 text-muted-foreground">
                                {row.label}
                            </dt>
                            <dd className="min-w-0 break-words text-right font-medium">
                                {row.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
        </Card>
    );
}
