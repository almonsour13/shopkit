"use client";

import { useOrderStore } from "@/features/order/store/order-store";
import { useMounted } from "@/shared/hooks/use-mounted";

/**
 * How many of one product are in the order (0 until mounted, so the saved
 * order never causes a hydration mismatch).
 *
 * New: product tiles used `useOrderSummary()`, which re-renders every tile on
 * the page whenever any line in the order changes. This selector returns a
 * single number, so a tile only re-renders when its own quantity changes.
 */
export function useProductInOrder(productId: string) {
    const mounted = useMounted();
    const quantity = useOrderStore(
        (state) =>
            state.lines.find((line) => line.product.id === productId)
                ?.quantity ?? 0,
    );

    return mounted ? quantity : 0;
}
