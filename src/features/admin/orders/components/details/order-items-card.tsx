// order-items-card.tsx
import { ProductImage } from "@/shared/components/product-image";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { MoneyText } from "@/shared/components/money-text";
import { TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";

type Item = AdminOrderDetails["items"][number];

const head =
    "text-xs font-medium uppercase tracking-wide text-muted-foreground";

function ItemRow({ item, showStock }: { item: Item; showStock: boolean }) {
    const short =
        showStock && item.product && item.product.stocks < item.quantity;

    return (
        <TableRow>
            <TableCell>
                <div className="flex items-center gap-3">
                    <ProductImage
                        src={item.product?.imageUrl ?? undefined}
                        className="size-12 shrink-0 rounded-md"
                        iconClassName="size-4"
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                        {item.product ? (
                            <Link
                                href={`/admin/products/${item.product.slug}`}
                                className="truncate font-medium hover:underline"
                            >
                                {item.productName}
                            </Link>
                        ) : (
                            <span className="truncate font-medium">
                                {item.productName}
                            </span>
                        )}
                        <span className="truncate text-xs text-muted-foreground">
                            <span className="font-mono">{item.productSku}</span>
                            {!item.product && " · Product removed"}
                        </span>
                        {short && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                                <TriangleAlert className="size-3" aria-hidden />
                                Only {item.product?.stocks} in stock
                            </span>
                        )}
                    </div>
                </div>
            </TableCell>
            <TableCell className="text-right tabular-nums text-muted-foreground">
                <MoneyText value={item.unitPrice} />
            </TableCell>
            <TableCell className="text-right tabular-nums">
                × {item.quantity}
            </TableCell>
            <TableCell className="text-right text-base font-semibold tabular-nums">
                <MoneyText value={item.lineTotal} />
            </TableCell>
        </TableRow>
    );
}

export default function OrderItemsCard({
    items,
    showStock,
}: {
    items: Item[];
    showStock: boolean;
}) {
    return (
        <Card className="min-w-0 flex-2 gap-0 overflow-hidden p-0">
            <CardHeader className="border-b px-4 py-3">
                <CardTitle className="flex items-baseline gap-2">
                    Items
                    <span className="text-sm font-normal tabular-nums text-muted-foreground">
                        {items.length}
                    </span>
                </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className={head}>Product</TableHead>
                            <TableHead className={`${head} text-right`}>
                                Price
                            </TableHead>
                            <TableHead className={`${head} text-right`}>
                                Qty
                            </TableHead>
                            <TableHead className={`${head} text-right`}>
                                Total
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {items.map((item) => (
                            <ItemRow
                                key={item.id}
                                item={item}
                                showStock={showStock}
                            />
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
