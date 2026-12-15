import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import type { AdminProduct } from "@/shared/types";
import ProductRow from "@/features/admin/product/components/list/product-row";

export default function ProductsTable({
    products,
    page,
    totalPages,
    isFetching,
    onPageChange,
}: {
    products: AdminProduct[];
    page: number;
    totalPages: number;
    isFetching: boolean;
    onPageChange: (page: number) => void;
}) {
    return (
        <div
            className={cn(
                "flex flex-col gap-4 transition-opacity",
                isFetching && "opacity-60",
            )}
        >
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Cost Price</TableHead>
                            <TableHead>Stocks</TableHead>
                            <TableHead className="hidden">Featured</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className={cn("w-16 text-right")}>
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product) => (
                            <ProductRow key={product.id} product={product} />
                        ))}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page <= 1 || isFetching}
                        onClick={() => onPageChange(page - 1)}
                    >
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="xl"
                        disabled={page >= totalPages || isFetching}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
