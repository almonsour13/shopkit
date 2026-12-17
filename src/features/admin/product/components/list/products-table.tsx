import ProductRow from "@/features/admin/product/components/list/product-row";
import { TablePagination } from "@/shared/components/table-pagination";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";
import type { AdminProductListItem } from "@/shared/types";

export default function ProductsTable({
    products,
    page,
    totalPages,
    isFetching,
    onPageChange,
}: {
    products: AdminProductListItem[];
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
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Cost price</TableHead>
                            <TableHead>Revenue</TableHead>
                            <TableHead>Profit</TableHead>
                            <TableHead>Sold</TableHead>
                            <TableHead>Stocks</TableHead>
                            <TableHead className="hidden">Featured</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-16 text-right">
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

            <TablePagination
                page={page}
                totalPages={totalPages}
                isFetching={isFetching}
                onPageChange={onPageChange}
            />
        </div>
    );
}
