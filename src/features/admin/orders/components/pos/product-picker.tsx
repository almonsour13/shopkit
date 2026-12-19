"use client";

import OrderProductPicker from "@/features/admin/orders/components/shared/order-product-picker";
import { usePosCart } from "@/features/admin/orders/hooks/use-pos-cart";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { api } from "@/shared/lib/api";
import type { Paginated, Product } from "@/shared/types";
import { useCallback, useMemo } from "react";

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
        isPending,
        isFetching,
        isError,
        refetch,
    } = useProducts({ inStock: true });

    // One lookup per render instead of a list scan for every tile.
    const quantities = useMemo(
        () => new Map(cart.lines.map((line) => [line.product.id, line.quantity])),
        [cart.lines],
    );

    const lookupProducts = useCallback(async (term: string) => {
        const { data: found } = await api.get<Paginated<Product>>(
            "/api/products",
            { params: { search: term, inStock: true, limit: 10 } },
        );
        return found.items;
    }, []);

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
            lookupProducts={lookupProducts}
        />
    );
}
