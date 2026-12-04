"use client";

import type { PublicProduct } from "@/features/catalog/types/product";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const MAX_QUANTITY = 99;

export interface OrderLine {
    product: PublicProduct;
    quantity: number;
}

interface OrderState {
    lines: OrderLine[];
    /** stays the same for one order, renewed when the order is cleared */
    orderRef: string;
    add: (product: PublicProduct, quantity?: number) => void;
    setQuantity: (productId: string, quantity: number) => void;
    remove: (productId: string) => void;
    clear: () => void;
}

const clamp = (quantity: number, max = MAX_QUANTITY) =>
    Math.min(max, MAX_QUANTITY, Math.max(1, Math.floor(quantity)));

function makeRef(): string {
    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export const useOrderStore = create<OrderState>()(
    persist(
        (set) => ({
            lines: [],
            orderRef: makeRef(),

            add: (product, quantity = 1) => {
                if (!Number.isFinite(quantity) || quantity < 1) return;

                set((state) => {
                    if (product.stocks <= 0) return state;

                    const found = state.lines.find(
                        (l) => l.product.id === product.id,
                    );

                    if (!found) {
                        return {
                            lines: [
                                ...state.lines,
                                {
                                    product,
                                    quantity: clamp(quantity, product.stocks),
                                },
                            ],
                        };
                    }

                    if (found.quantity >= product.stocks) return state;

                    return {
                        lines: state.lines.map((l) =>
                            l.product.id === product.id
                                ? {
                                      product, // refresh price/stock from the latest data
                                      quantity: clamp(
                                          l.quantity + quantity,
                                          product.stocks,
                                      ),
                                  }
                                : l,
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
                                            quantity: clamp(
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

            clear: () => set({ lines: [], orderRef: makeRef() }),
        }),
        {
            name: "ethan-fishing-order",
            version: 1,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                lines: state.lines,
                orderRef: state.orderRef,
            }),
        },
    ),
);
