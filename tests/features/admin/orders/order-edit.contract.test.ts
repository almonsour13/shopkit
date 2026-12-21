import { describe, expect, it } from "vitest";

import type { AdminOrderDetails } from "@/features/admin/orders/hooks/use-admin-order-details";
import {
    addProductToOrderEdit,
    buildOrderEditLines,
    describeOrderEditChanges,
    orderEditSnapshot,
    setOrderEditLineQuantity,
    summarizeOrderEdit,
    summarizeOrderEditChanges,
    toUpdateOrderPayload,
} from "@/features/admin/orders/lib/order-edit";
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
    images: ["https://example.com/desk-lamp.jpg"],
    category: null,
    variantCount: 1,
    ...overrides,
});

const order = (): AdminOrderDetails => ({
    id: "order-1",
    number: 204,
    status: "PENDING",
    source: "ONLINE",
    total: 20,
    customerName: "Ana",
    customerContact: "ana@example.com",
    note: "Pickup",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null,
    completedAt: null,
    cancelledAt: null,
    voidedAt: null,
    voidReason: null,
    voidedBy: null,
    returnedAt: null,
    items: [
        {
            id: "item-1",
            productId: "p1",
            variantId: null,
            variantLabel: null,
            productName: "Desk Lamp",
            productSku: "SKU-1",
            unitPrice: 10,
            quantity: 2,
            lineTotal: 20,
            product: {
                id: "p1",
                slug: "p1",
                status: "ACTIVE",
                stocks: 5,
                lowStockAt: 3,
                price: 12,
                imageUrl: "https://example.com/desk-lamp.jpg",
            },
        },
    ],
});

describe("order edit rules", () => {
    it("keeps the order-time price for existing lines and uses the current price for new lines", () => {
        const lines = buildOrderEditLines(order());
        expect(lines[0].unitPrice).toBe(10);
        expect(lines[0].product?.price).toBe(12);

        const withNew = addProductToOrderEdit(
            lines,
            product({ id: "p2", name: "Notebook", price: 25 }),
        );
        expect(withNew).toHaveLength(2);
        expect(withNew[1].unitPrice).toBe(25);
    });

    it("increments an existing line without replacing its saved price", () => {
        const lines = addProductToOrderEdit(
            buildOrderEditLines(order()),
            product({ price: 12, stocks: 5 }),
        );
        expect(lines).toHaveLength(1);
        expect(lines[0].quantity).toBe(3);
        expect(lines[0].unitPrice).toBe(10);
    });

    it("clamps increases to stock but still allows reducing an over-stock line", () => {
        const lines = buildOrderEditLines(order());
        expect(setOrderEditLineQuantity(lines, "item-1", 9)[0].quantity).toBe(5);

        const overStock = lines.map((line) => ({ ...line, quantity: 8 }));
        expect(setOrderEditLineQuantity(overStock, "item-1", 7)[0].quantity).toBe(7);
        expect(setOrderEditLineQuantity(overStock, "item-1", 9)[0].quantity).toBe(8);
    });

    it("removes a line at zero and never increases an unavailable product", () => {
        const lines = buildOrderEditLines(order());
        expect(setOrderEditLineQuantity(lines, "item-1", 0)).toEqual([]);

        const unavailable = lines.map((line) => ({
            ...line,
            product: line.product ? { ...line.product, status: "ARCHIVED" as const } : null,
        }));
        expect(setOrderEditLineQuantity(unavailable, "item-1", 4)[0].quantity).toBe(2);
        expect(setOrderEditLineQuantity(unavailable, "item-1", 1)[0].quantity).toBe(1);
    });

    it("totals in whole cents and trims customer fields in the payload", () => {
        const lines = buildOrderEditLines(order()).map((line) => ({
            ...line,
            unitPrice: 19.99,
            quantity: 3,
        }));
        expect(summarizeOrderEdit(lines)).toEqual({
            count: 3,
            total: 59.97,
            items: 1,
        });

        const payload = toUpdateOrderPayload(
            lines,
            {
                customerName: "  Ana  ",
                customerContact: "  ana@example.com ",
                note: "  Pickup  ",
            },
            "2026-01-01T00:00:00.000Z",
        );
        expect(payload).toEqual({
            items: [
                {
                    orderItemId: "item-1",
                    productId: "p1",
                    variantId: null,
                    quantity: 3,
                },
            ],
            customerName: "Ana",
            customerContact: "ana@example.com",
            note: "Pickup",
            expectedUpdatedAt: "2026-01-01T00:00:00.000Z",
        });
    });

    it("treats whitespace-only edits as unchanged", () => {
        const lines = buildOrderEditLines(order());
        const initial = orderEditSnapshot(
            lines,
            { customerName: "Ana", customerContact: "", note: "" },
            "2026-01-01T00:00:00.000Z",
        );
        const spaced = orderEditSnapshot(
            lines,
            { customerName: " Ana ", customerContact: " ", note: "" },
            "2026-01-01T00:00:00.000Z",
        );
        expect(spaced).toBe(initial);
    });

    it("summarizes what changed for the footer", () => {
        const initialLines = buildOrderEditLines(order());
        const initialDetails = {
            customerName: "Ana",
            customerContact: "",
            note: "",
        };

        const unchanged = summarizeOrderEditChanges(
            initialLines,
            initialDetails,
            initialLines,
            { customerName: " Ana ", customerContact: " ", note: "" },
        );
        expect(unchanged).toEqual({
            added: 0,
            removed: 0,
            updated: 0,
            detailsChanged: false,
        });
        expect(describeOrderEditChanges(unchanged)).toBe("");

        const withNew = addProductToOrderEdit(
            initialLines,
            product({ id: "p2", name: "Notebook", price: 25 }),
        );
        const changed = summarizeOrderEditChanges(
            initialLines,
            initialDetails,
            withNew.map((line) =>
                line.key === "item-1" ? { ...line, quantity: 3 } : line,
            ),
            { customerName: "Ana", customerContact: "", note: "Pickup" },
        );
        expect(changed).toEqual({
            added: 1,
            removed: 0,
            updated: 1,
            detailsChanged: true,
        });
        expect(describeOrderEditChanges(changed)).toBe(
            "1 added · 1 quantity changed · details edited",
        );

        const removed = summarizeOrderEditChanges(
            initialLines,
            initialDetails,
            [],
            initialDetails,
        );
        expect(removed).toEqual({
            added: 0,
            removed: 1,
            updated: 0,
            detailsChanged: false,
        });
        expect(describeOrderEditChanges(removed)).toBe("1 removed");
    });
});
