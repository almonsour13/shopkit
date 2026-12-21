"use client";

import type { PublicProduct, PublicProductVariant } from "@/shared/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const MAX_QUANTITY = 99;
export const ORDER_STORAGE_KEY = "ethan-fishing-order";

export interface OrderLine {
    product: PublicProduct;
    /** The chosen variant; null for plain products (their default variant). */
    variant: PublicProductVariant | null;
    quantity: number;
}

/** Stable identity of one cart line: a product plus the selected variant. */
export function orderLineKey(line: {
    product: Pick<PublicProduct, "id">;
    variant?: Pick<PublicProductVariant, "id"> | null;
}): string {
    return `${line.product.id}:${line.variant?.id ?? ""}`;
}

/** Price of one unit on this line, from the selected variant when there is one. */
export function orderLinePrice(line: {
    product: Pick<PublicProduct, "price">;
    variant?: Pick<PublicProductVariant, "price"> | null;
}): number {
    return Number(line.variant ? line.variant.price : line.product.price);
}

/** Stock available to this line. */
export function orderLineStock(line: {
    product: Pick<PublicProduct, "stocks">;
    variant?: Pick<PublicProductVariant, "stocks"> | null;
}): number {
    return Math.max(0, line.variant ? line.variant.stocks : line.product.stocks);
}

interface OrderStoreState {
    lines: OrderLine[];
    /** stays the same for one order, renewed when the order is cleared */
    orderRef: string;
    add: (
        product: PublicProduct,
        quantity?: number,
        variant?: PublicProductVariant | null,
    ) => void;
    setQuantity: (lineKey: string, quantity: number) => void;
    remove: (lineKey: string) => void;
    /** Replaces the lines, e.g. after refreshing them with current prices. */
    replaceLines: (lines: OrderLine[]) => void;
    clear: () => void;
}

const clampQuantity = (quantity: number, max = MAX_QUANTITY) =>
    Math.min(max, MAX_QUANTITY, Math.max(1, Math.floor(quantity)));

function createOrderReference(): string {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export const useOrderStore = create<OrderStoreState>()(
    persist(
        (set) => ({
            lines: [],
            orderRef: createOrderReference(),

            add: (product, quantity = 1, variant = null) => {
                if (!Number.isFinite(quantity) || quantity < 1) return;

                const chosen = variant ?? null;
                const stock = orderLineStock({ product, variant: chosen });
                if (stock <= 0) return;

                const newLine: OrderLine = {
                    product,
                    variant: chosen,
                    quantity: clampQuantity(quantity, stock),
                };
                const key = orderLineKey(newLine);

                set((state) => {
                    const existingLine = state.lines.find(
                        (line) => orderLineKey(line) === key,
                    );

                    if (!existingLine) {
                        return { lines: [...state.lines, newLine] };
                    }

                    if (existingLine.quantity >= stock) return state;

                    return {
                        lines: state.lines.map((line) =>
                            orderLineKey(line) === key
                                ? {
                                      // refresh price/stock from the latest data
                                      product,
                                      variant: chosen,
                                      quantity: clampQuantity(
                                          line.quantity + quantity,
                                          stock,
                                      ),
                                  }
                                : line,
                        ),
                    };
                });
            },

            setQuantity: (lineKey, quantity) => {
                if (!Number.isFinite(quantity)) return;

                set((state) => ({
                    lines:
                        quantity < 1
                            ? state.lines.filter(
                                  (line) => orderLineKey(line) !== lineKey,
                              )
                            : state.lines.map((line) =>
                                  orderLineKey(line) === lineKey
                                      ? {
                                            ...line,
                                            quantity: clampQuantity(
                                                quantity,
                                                Math.max(
                                                    1,
                                                    orderLineStock(line),
                                                ),
                                            ),
                                        }
                                      : line,
                              ),
                }));
            },

            remove: (lineKey) =>
                set((state) => ({
                    lines: state.lines.filter(
                        (line) => orderLineKey(line) !== lineKey,
                    ),
                })),

            replaceLines: (lines) => set({ lines }),

            clear: () => set({ lines: [], orderRef: createOrderReference() }),
        }),
        {
            name: ORDER_STORAGE_KEY,
            version: 2,
            storage: createJSONStorage(() => localStorage),
            migrate: (persisted) => {
                const state = persisted as {
                    lines?: Array<Partial<OrderLine>>;
                    orderRef?: string;
                };
                return {
                    lines: (state.lines ?? []).map((line) => ({
                        ...line,
                        variant: line.variant ?? null,
                    })) as OrderLine[],
                    orderRef: state.orderRef ?? createOrderReference(),
                };
            },
            partialize: (state) => ({
                lines: state.lines,
                orderRef: state.orderRef,
            }),
        },
    ),
);
