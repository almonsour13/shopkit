import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: { product: { findFirst: vi.fn() } },
}));

vi.mock("server-only", () => ({}));
// "use cache" only runs inside Next, so the cache lifetime call is a no-op here.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));

import { getProductSeo } from "@/features/catalog/server";

const variantRow = (over: Record<string, unknown> = {}) => ({
    id: "variant-1",
    label: "Default",
    options: null,
    price: { toNumber: () => 1250.5 },
    stocks: 3,
    lowStockAt: 2,
    isActive: true,
    position: 0,
    deletedAt: null,
    images: [{ url: "https://cdn.example/rod.jpg" }],
    ...over,
});

const row = (over: Record<string, unknown> = {}) => ({
    slug: "carbon-rod",
    name: "Carbon rod",
    description: "A light rod.",
    images: [{ url: "https://cdn.example/rod.jpg" }, { url: "https://cdn.example/2.jpg" }],
    category: { name: "Rods" },
    variants: [variantRow()],
    ...over,
});

beforeEach(() => vi.clearAllMocks());

describe("getProductSeo", () => {
    it("returns only the public facts used for page metadata", async () => {
        prismaMock.product.findFirst.mockResolvedValue(row());

        await expect(getProductSeo("carbon-rod")).resolves.toEqual({
            slug: "carbon-rod",
            name: "Carbon rod",
            description: "A light rod.",
            price: 1250.5,
            inStock: true,
            image: "https://cdn.example/rod.jpg",
            category: "Rods",
        });
    });

    it("only looks up active, not-deleted products", async () => {
        prismaMock.product.findFirst.mockResolvedValue(null);

        await getProductSeo("carbon-rod");

        expect(prismaMock.product.findFirst).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    status: "ACTIVE",
                    deletedAt: null,
                }),
            }),
        );
    });

    it("returns null for a product that does not exist", async () => {
        prismaMock.product.findFirst.mockResolvedValue(null);

        await expect(getProductSeo("ghost")).resolves.toBeNull();
    });

    it("handles a product with no photo, category or stock", async () => {
        prismaMock.product.findFirst.mockResolvedValue(
            row({
                images: [],
                category: null,
                variants: [variantRow({ stocks: 0 })],
            }),
        );

        await expect(getProductSeo("carbon-rod")).resolves.toMatchObject({
            inStock: false,
            image: null,
            category: null,
        });
    });
});
