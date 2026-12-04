"use client";

import { useMounted } from "@/shared/hooks/use-mounted";
import { useOrderStore } from "@/features/orders/store/use-order.store";

/** Cart lines + totals. Empty until mounted, so the persisted cart never causes a hydration mismatch. */
export function useOrderSummary() {
    const mounted = useMounted();
    const stored = useOrderStore((s) => s.lines);

    const lines = mounted ? stored : ([] as typeof stored);
    const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
    const total = lines.reduce(
        (n, l) => n + Number(l.product.price) * l.quantity,
        0,
    );

    return { lines, itemCount, total };
}
