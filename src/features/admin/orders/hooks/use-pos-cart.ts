"use client";

import type { Product } from "@/shared/types";
import { useCallback, useMemo, useState } from "react";

export type PosCartLine = {
    product: Product;
    quantity: number;
};

export function usePosCart() {
    const [lines, setLines] = useState<PosCartLine[]>([]);

    const add = useCallback((product: Product) => {
        if (product.stocks < 1) return;
        setLines((current) => {
            const existing = current.find((line) => line.product.id === product.id);
            if (!existing) return [...current, { product, quantity: 1 }];
            if (existing.quantity >= product.stocks) return current;
            return current.map((line) =>
                line.product.id === product.id
                    ? {
                          product,
                          quantity: Math.min(line.quantity + 1, product.stocks, 99),
                      }
                    : line,
            );
        });
    }, []);

    const setQuantity = useCallback((productId: string, nextQuantity: number) => {
        setLines((current) =>
            current.flatMap((line) => {
                if (line.product.id !== productId) return [line];
                if (nextQuantity < 1) return [];
                return [
                    {
                        ...line,
                        quantity: Math.min(
                            Math.floor(nextQuantity),
                            line.product.stocks,
                            99,
                        ),
                    },
                ];
            }),
        );
    }, []);

    const clear = useCallback(() => setLines([]), []);
    const summary = useMemo(() => {
        const totalCents = lines.reduce(
            (sum, line) =>
                sum + Math.round(Number(line.product.price) * 100) * line.quantity,
            0,
        );
        return {
            count: lines.reduce((sum, line) => sum + line.quantity, 0),
            total: totalCents / 100,
            items: lines.length,
        };
    }, [lines]);

    return { lines, add, setQuantity, clear, ...summary };
}
