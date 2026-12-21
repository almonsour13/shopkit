"use client";

import { useMounted } from "@/shared/hooks/use-mounted";
import {
    orderLinePrice,
    useOrderStore,
} from "@/features/order/store/order-store";
import { lineAmount, sumAmounts } from "@/shared/lib/money";

/** Cart lines + totals. Empty until mounted, so the persisted cart never causes a hydration mismatch. */
export function useOrderSummary() {
    const mounted = useMounted();
    const persistedLines = useOrderStore((state) => state.lines);

    const lines = mounted ? persistedLines : ([] as typeof persistedLines);
    const itemCount = lines.reduce((count, line) => count + line.quantity, 0);
    // totalled in cents so it matches what the server records
    const total = sumAmounts(
        lines.map((line) =>
            lineAmount(orderLinePrice(line), line.quantity),
        ),
    );

    return { lines, itemCount, total };
}
