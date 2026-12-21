"use client";

import OrderProductPicker from "@/features/admin/orders/components/shared/order-product-picker";
import { useOrderProductOptions } from "@/features/admin/orders/hooks/use-order-product-options";
import type { OrderEditLine } from "@/features/admin/orders/lib/order-edit";
import { orderOptionKey } from "@/shared/lib/variants";
import type { Product } from "@/shared/types";
import { useMemo } from "react";

type OrderEditProductPickerProps = {
    lines: OrderEditLine[];
    onAdd: (product: Product) => void;
};

export default function OrderEditProductPicker({
    lines,
    onAdd,
}: OrderEditProductPickerProps) {
    const {
        data,
        meta,
        page,
        setPage,
        search,
        searchValue,
        setSearch,
        category,
        setCategory,
        lookupProduct,
        isPending,
        isFetching,
        isError,
        refetch,
    } = useOrderProductOptions();

    const quantities = useMemo(
        () =>
            new Map(
                lines
                    .filter(
                        (line): line is OrderEditLine & { productId: string } =>
                            Boolean(line.productId),
                    )
                    .map((line) => [
                        orderOptionKey({
                            id: line.productId,
                            variantId: line.variantId,
                        }),
                        line.quantity,
                    ]),
            ),
        [lines],
    );

    return (
        <OrderProductPicker
            data={data}
            meta={meta}
            page={page}
            search={search}
            searchValue={searchValue}
            category={category}
            quantities={quantities}
            isPending={isPending}
            isFetching={isFetching}
            isError={isError}
            toastId="order-edit-search-add"
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onPageChange={setPage}
            onRetry={() => refetch()}
            onAdd={onAdd}
            lookupProducts={lookupProduct}
        />
    );
}
