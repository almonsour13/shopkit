"use client";

import type { PublicProduct } from "@/shared/types";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const MAX_QUANTITY = 99;
export const ORDER_STORAGE_KEY = "ethan-fishing-order";

export interface OrderLine {
    product: PublicProduct;
    quantity: number;
}

interface OrderStoreState {
    lines: OrderLine[];
    /** stays the same for one order, renewed when the order is cleared */
    orderRef: string;
    add: (product: PublicProduct, quantity?: number) => void;
    setQuantity: (productId: string, quantity: number) => void;
    remove: (productId: string) => void;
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

            add: (product, quantity = 1) => {
                if (!Number.isFinite(quantity) || quantity < 1) return;

                set((state) => {
                    if (product.stocks <= 0) return state;

                    const existingLine = state.lines.find(
                        (line) => line.product.id === product.id,
                    );

                    if (!existingLine) {
                        return {
                            lines: [
                                ...state.lines,
                                {
                                    product,
                                    quantity: clampQuantity(
                                        quantity,
                                        product.stocks,
                                    ),
                                },
                            ],
                        };
                    }

                    if (existingLine.quantity >= product.stocks) return state;

                    return {
                        lines: state.lines.map((line) =>
                            line.product.id === product.id
                                ? {
                                      product, // refresh price/stock from the latest data
                                      quantity: clampQuantity(
                                          line.quantity + quantity,
                                          product.stocks,
                                      ),
                                  }
                                : line,
                        ),
                    };
                });
            },

            setQuantity: (productId, quantity) => {
                if (!Number.isFinite(quantity)) return;

                set((state) => ({
                    lines:
                        quantity < 1
                            ? state.lines.filter(
                                  (line) => line.product.id !== productId,
                              )
                            : state.lines.map((line) =>
                                  line.product.id === productId
                                      ? {
                                            ...line,
                                            quantity: clampQuantity(
                                                quantity,
                                                Math.max(
                                                    1,
                                                    line.product.stocks,
                                                ),
                                            ),
                                        }
                                      : line,
                              ),
                }));
            },

            remove: (productId) =>
                set((state) => ({
                    lines: state.lines.filter(
                        (line) => line.product.id !== productId,
                    ),
                })),

            replaceLines: (lines) => set({ lines }),

            clear: () => set({ lines: [], orderRef: createOrderReference() }),
        }),
        {
            name: ORDER_STORAGE_KEY,
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                lines: state.lines,
                orderRef: state.orderRef,
            }),
        },
    ),
);
