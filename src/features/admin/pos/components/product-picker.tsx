"use client";

import { useOrderProductOptions } from "@/features/admin/orders/hooks/use-order-product-options";
import OrderProductPicker from "@/features/admin/orders/components/shared/order-product-picker";
import { usePosCart } from "@/features/admin/pos/hooks/use-pos-cart";
import { posLineKey } from "@/features/admin/pos/lib/pos-cart";
import { useMemo } from "react";

type ProductPickerProps = {
    cart: ReturnType<typeof usePosCart>;
};

export default function ProductPicker({ cart }: ProductPickerProps) {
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

    // One lookup per render instead of a list scan for every tile. Keys are
    // per variant, so each variant shows its own quantity in the order.
    const quantities = useMemo(
        () =>
            new Map(
                cart.lines.map((line) => [posLineKey(line), line.quantity]),
            ),
        [cart.lines],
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
            toastId="pos-search-add"
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
            onPageChange={setPage}
            onRetry={() => refetch()}
            onAdd={cart.add}
            lookupProducts={lookupProduct}
        />
    );
}
