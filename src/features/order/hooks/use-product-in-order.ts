"use client";

import {
    orderLineKey,
    useOrderStore,
} from "@/features/order/store/order-store";
import { useMounted } from "@/shared/hooks/use-mounted";

/**
 * How many of one product (or one variant, when variantId is given) are in the
 * order. 0 until mounted, so the saved order never causes a hydration mismatch.
 */
export function useProductInOrder(productId: string, variantId?: string | null) {
    const mounted = useMounted();
    const quantity = useOrderStore((state) => {
        if (variantId !== undefined) {
            const key = orderLineKey({
                product: { id: productId },
                variant: variantId ? { id: variantId } : null,
            });
            return (
                state.lines.find((line) => orderLineKey(line) === key)
                    ?.quantity ?? 0
            );
        }
        return state.lines
            .filter((line) => line.product.id === productId)
            .reduce((sum, line) => sum + line.quantity, 0);
    });

    return mounted ? quantity : 0;
}
