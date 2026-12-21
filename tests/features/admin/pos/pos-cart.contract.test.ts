import { describe, expect, it } from "vitest";

import {
    addProduct,
    lineTotal,
    maxLineQuantity,
    setLineQuantity,
    summarizeCart,
    type PosCartLine,
} from "@/features/admin/pos/lib/pos-cart";
import type { Product } from "@/shared/types";

const product = (overrides: Partial<Product> = {}): Product => ({
    id: "p1",
    slug: "p1",
    sku: "SKU-1",
    name: "Desk Lamp",
    description: null,
    price: 10,
    stocks: 5,
    lowStockAt: 3,
    featured: false,
    images: [],
    category: null,
    variantCount: 1,
    ...overrides,
});

describe("POS cart rules", () => {
    it("adds a product once, then increases its quantity", () => {
        const p = product();
        let lines: PosCartLine[] = addProduct([], p);
        expect(lines).toEqual([{ product: p, quantity: 1 }]);

        lines = addProduct(lines, p);
        expect(lines).toHaveLength(1);
        expect(lines[0].quantity).toBe(2);
    });

    it("never adds more than the stock or the 99 unit cap", () => {
        const p = product({ stocks: 2 });
        let lines = addProduct(addProduct(addProduct([], p), p), p);
        expect(lines[0].quantity).toBe(2);

        const plenty = product({ id: "p2", stocks: 500 });
        lines = setLineQuantity(addProduct([], plenty), "p2", 250);
        expect(lines[0].quantity).toBe(99);
        expect(maxLineQuantity(plenty)).toBe(99);
    });

    it("ignores sold-out products", () => {
        expect(addProduct([], product({ stocks: 0 }))).toEqual([]);
    });

    it("refreshes the product snapshot when the same product is added again", () => {
        const first = addProduct([], product({ stocks: 5, price: 10 }));
        const next = addProduct(first, product({ stocks: 4, price: 12 }));
        expect(next[0].product.price).toBe(12);
        expect(next[0].product.stocks).toBe(4);
    });

    it("removes a line when the quantity drops below 1 and rounds down decimals", () => {
        const lines = addProduct([], product());
        expect(setLineQuantity(lines, "p1", 0)).toEqual([]);
        expect(setLineQuantity(lines, "p1", 3.9)[0].quantity).toBe(3);
        expect(setLineQuantity(lines, "p1", Number.NaN)).toBe(lines);
    });

    it("totals in whole cents", () => {
        const p = product({ price: 19.99, stocks: 10 });
        expect(lineTotal(p, 3)).toBe(59.97);

        const lines = setLineQuantity(addProduct([], p), "p1", 3);
        expect(summarizeCart(lines)).toEqual({ count: 3, total: 59.97, items: 1 });
    });
});
