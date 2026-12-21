import { beforeEach, describe, expect, it, vi } from "vitest";

// A tiny stand-in for the browser's localStorage, shared by "both tabs". It
// must exist before the store is imported, because the store reads it on creation.
const memory = vi.hoisted(() => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
    });
    return data;
});

import { syncOrderFromStorage } from "@/features/order/hooks/use-sync-order-across-tabs";
import {
    ORDER_STORAGE_KEY,
    useOrderStore,
} from "@/features/order/store/order-store";

const savedByAnotherTab = (productId: string, quantity: number) =>
    JSON.stringify({
        state: {
            lines: [
                {
                    quantity,
                    product: {
                        id: productId,
                        slug: productId,
                        sku: productId,
                        name: `Product ${productId}`,
                        description: null,
                        price: 100,
                        stocks: 10,
                        lowStockAt: 2,
                        featured: false,
                        images: [],
                        category: null,
                    },
                },
            ],
            orderRef: "ref-from-other-tab",
        },
        version: 1,
    });

beforeEach(() => {
    memory.clear();
    useOrderStore.setState({ lines: [], orderRef: "this-tab" });
});

describe("syncOrderFromStorage", () => {
    it("picks up the order another tab saved", async () => {
        memory.set(ORDER_STORAGE_KEY, savedByAnotherTab("mug", 2));

        syncOrderFromStorage({ key: ORDER_STORAGE_KEY });
        await vi.waitFor(() =>
            expect(useOrderStore.getState().lines).toHaveLength(1),
        );

        expect(useOrderStore.getState().lines[0]).toMatchObject({
            quantity: 2,
            product: { id: "mug" },
        });
        expect(useOrderStore.getState().orderRef).toBe("ref-from-other-tab");
    });

    it("ignores changes to other storage keys", async () => {
        memory.set("something-else", "x");
        memory.set(ORDER_STORAGE_KEY, savedByAnotherTab("mug", 2));

        syncOrderFromStorage({ key: "something-else" });
        await Promise.resolve();

        expect(useOrderStore.getState().lines).toHaveLength(0);
    });

    it("shows the other tab's empty cart after an order was sent there", async () => {
        useOrderStore.setState({
            lines: JSON.parse(savedByAnotherTab("mug", 2)).state.lines,
        });
        memory.set(
            ORDER_STORAGE_KEY,
            JSON.stringify({
                state: { lines: [], orderRef: "new-ref" },
                version: 1,
            }),
        );

        syncOrderFromStorage({ key: ORDER_STORAGE_KEY });
        await vi.waitFor(() =>
            expect(useOrderStore.getState().lines).toHaveLength(0),
        );
    });
});
