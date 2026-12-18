"use client";

import {
    addProduct,
    setLineQuantity,
    summarizeCart,
    type PosCartLine,
} from "@/features/admin/orders/lib/pos-cart";
import type { Product } from "@/shared/types";
import { useCallback, useMemo, useState } from "react";

// The type moved to lib/pos-cart; re-exported so existing imports keep working.
export type { PosCartLine };

export function usePosCart() {
    const [lines, setLines] = useState<PosCartLine[]>([]);

    const add = useCallback(
        (product: Product) =>
            setLines((current) => addProduct(current, product)),
        [],
    );

    const setQuantity = useCallback(
        (productId: string, nextQuantity: number) =>
            setLines((current) =>
                setLineQuantity(current, productId, nextQuantity),
            ),
        [],
    );

    const clear = useCallback(() => setLines([]), []);
    const summary = useMemo(() => summarizeCart(lines), [lines]);

    return { lines, add, setQuantity, clear, ...summary };
}
