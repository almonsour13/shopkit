"use client";

import { useMounted } from "@/shared/hooks/use-mounted";
import { useOrderStore } from "@/features/order/store/order-store";

/** Cart lines + totals. Empty until mounted, so the persisted cart never causes a hydration mismatch. */
export function useOrderSummary() {
    const mounted = useMounted();
    const persistedLines = useOrderStore((state) => state.lines);

    const lines = mounted ? persistedLines : ([] as typeof persistedLines);
    const itemCount = lines.reduce((count, line) => count + line.quantity, 0);
    const total = lines.reduce(
        (sum, line) => sum + Number(line.product.price) * line.quantity,
        0,
    );

    return { lines, itemCount, total };
}
