// New: cash-handling helpers for the counter. Nothing here is sent to the
// server; the sale API still only records the items, customer and note.

export type CashState = "empty" | "invalid" | "short" | "exact" | "change";

export type CashEvaluation = {
    state: CashState;
    /** Amount typed in pesos, or null when empty or invalid. */
    received: number | null;
    /** Change to give back (state "change") or amount still missing (state "short"). */
    amount: number;
};

const MAX_CASH = 10_000_000;
const toCents = (value: number) => Math.round(value * 100);

/** Accepts "1,000", "₱1000.50" and "500"; returns null for anything else. */
export function parseCash(input: string): number | null {
    const cleaned = input.replace(/[,\s\u20B1]/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;

    const value = Number(cleaned);
    return Number.isFinite(value) && value <= MAX_CASH ? value : null;
}

export function evaluateCash(total: number, input: string): CashEvaluation {
    if (input.trim() === "") return { state: "empty", received: null, amount: 0 };

    const received = parseCash(input);
    if (received === null) return { state: "invalid", received: null, amount: 0 };

    const difference = toCents(received) - toCents(total);
    if (difference < 0) {
        return { state: "short", received, amount: -difference / 100 };
    }
    if (difference === 0) return { state: "exact", received, amount: 0 };
    return { state: "change", received, amount: difference / 100 };
}

/** True when the sale can be completed: no cash entered, or enough cash entered. */
export const canCompleteWithCash = (evaluation: CashEvaluation) =>
    evaluation.state === "empty" ||
    evaluation.state === "exact" ||
    evaluation.state === "change";

const DENOMINATIONS = [50, 100, 200, 500, 1000];

/** Up to three round amounts above the total, e.g. 235 -> 250, 300, 400. */
export function quickCashAmounts(total: number): number[] {
    if (!(total > 0)) return [];

    const amounts = new Set<number>();
    for (const denomination of DENOMINATIONS) {
        const rounded = Math.ceil(toCents(total) / (denomination * 100)) * denomination;
        if (toCents(rounded) > toCents(total)) amounts.add(rounded);
    }
    return [...amounts].sort((a, b) => a - b).slice(0, 3);
}
