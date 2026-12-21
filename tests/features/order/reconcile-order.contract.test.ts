import { describe, expect, it } from "vitest";
import {
    reconcileOrder,
    type FreshProduct,
} from "@/features/order/lib/reconcile-order";
import type { OrderLine } from "@/features/order/store/order-store";

const line = (
    id: string,
    over: { price?: number; stocks?: number; quantity?: number; name?: string } = {},
): OrderLine => ({
    quantity: over.quantity ?? 1,
    variant: null,
    product: {
        id,
        slug: id,
        sku: id.toUpperCase(),
        name: over.name ?? `Product ${id}`,
        description: null,
        price: over.price ?? 100,
        stocks: over.stocks ?? 10,
        lowStockAt: 2,
        featured: false,
        images: [],
        category: null,
        variantCount: 1,
    },
});

const fresh = (
    id: string,
    over: { price?: number | string; stocks?: number; name?: string } = {},
): FreshProduct => ({
    id,
    variantId: null,
    name: over.name ?? `Product ${id}`,
    price: over.price ?? 100,
    stocks: over.stocks ?? 10,
});

describe("reconcileOrder", () => {
    it("sends the order as is when nothing changed", () => {
        const result = reconcileOrder([line("a", { quantity: 2 })], [fresh("a")]);

        expect(result.needsReview).toBe(false);
        expect(result.stale).toBe(false);
        expect(result.items).toEqual([
            {
                key: "a:",
                id: "a",
                variantId: null,
                variantLabel: null,
                name: "Product a",
                price: 100,
                quantity: 2,
            },
        ]);
    });

    it("does not treat the same price in a different format as a change", () => {
        const result = reconcileOrder([line("a")], [fresh("a", { price: "100.00" })]);

        expect(result.repriced).toEqual([]);
        expect(result.needsReview).toBe(false);
    });

    it("flags a price change and sends the new price, not the saved one", () => {
        const result = reconcileOrder(
            [line("a", { price: 100, quantity: 2 })],
            [fresh("a", { price: 120 })],
        );

        expect(result.repriced).toEqual(["Product a"]);
        expect(result.needsReview).toBe(true);
        expect(result.stale).toBe(true);
        expect(result.items[0]).toMatchObject({ price: 120, quantity: 2 });
        // the cart is refreshed so its total matches what will be sent
        expect(result.lines[0].product.price).toBe(120);
    });

    it("limits the quantity to the stock that is left", () => {
        const result = reconcileOrder(
            [line("a", { quantity: 5 })],
            [fresh("a", { stocks: 3 })],
        );

        expect(result.limited).toEqual(["Product a"]);
        expect(result.items[0].quantity).toBe(3);
        expect(result.lines[0]).toMatchObject({
            quantity: 3,
            product: { stocks: 3 },
        });
        expect(result.needsReview).toBe(true);
    });

    it.each([
        ["is sold out", [fresh("a", { stocks: 0 })]],
        ["no longer exists", []],
    ])("removes a product that %s", (_label, products) => {
        const result = reconcileOrder([line("a"), line("b")], [...products, fresh("b")]);

        expect(result.removed).toEqual(["Product a"]);
        expect(result.items.map((item) => item.id)).toEqual(["b"]);
        expect(result.lines.map((entry) => entry.product.id)).toEqual(["b"]);
        expect(result.needsReview).toBe(true);
        expect(result.stale).toBe(true);
    });

    it("reports several changes at once, one list per kind", () => {
        const result = reconcileOrder(
            [line("a"), line("b", { quantity: 4 }), line("c")],
            [fresh("a", { price: 90 }), fresh("b", { stocks: 1 })],
        );

        expect(result.repriced).toEqual(["Product a"]);
        expect(result.limited).toEqual(["Product b"]);
        expect(result.removed).toEqual(["Product c"]);
    });

    it("quietly refreshes a renamed product without asking for a review", () => {
        const result = reconcileOrder(
            [line("a")],
            [fresh("a", { name: "Canvas backpack 2.0" })],
        );

        expect(result.needsReview).toBe(false);
        expect(result.stale).toBe(true);
        expect(result.items[0].name).toBe("Canvas backpack 2.0");
    });

    it("returns nothing to send when every product is gone", () => {
        const result = reconcileOrder([line("a")], []);

        expect(result.items).toEqual([]);
        expect(result.lines).toEqual([]);
    });
});
