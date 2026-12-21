import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        category: { findMany: vi.fn() },
        product: { count: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
        $transaction: vi.fn(),
    },
}));

vi.mock("@/server/infrastructure/prisma", () => ({ prisma: prismaMock }));
vi.mock("server-only", () => ({}));

import { GET as getCategories } from "@/app/api/categories/route";
import { GET as getProduct } from "@/app/api/products/[id]/route";
import { GET as getProducts } from "@/app/api/products/route";

const request = (url: string) => new NextRequest(`http://localhost${url}`);

const variantRow = (overrides: Record<string, unknown> = {}) => ({
    id: "variant-1",
    label: "Default",
    options: null,
    price: { toNumber: () => 42.5 },
    stocks: 7,
    lowStockAt: 2,
    isActive: true,
    deletedAt: null,
    sku: "SKU-1",
    position: 0,
    ...overrides,
});

describe("public catalog API response contracts", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    describe("GET /api/categories", () => {
        it("returns a public items envelope with the visible product count", async () => {
            prismaMock.category.findMany.mockResolvedValue([
                {
                    id: "cat-1",
                    name: "Accessories",
                    slug: "accessories",
                    imageUrl: null,
                    _count: { products: 3 },
                },
            ]);

            const response = await getCategories();

            expect(response.status).toBe(200);
            expect(response.headers.get("content-type")).toContain("application/json");
            expect(response.headers.get("cache-control")).toContain("s-maxage=300");
            await expect(response.json()).resolves.toEqual({
                items: [
                    {
                        id: "cat-1",
                        name: "Accessories",
                        slug: "accessories",
                        imageUrl: null,
                        productCount: 3,
                    },
                ],
            });
        });

        it("returns the standard message error envelope on failure", async () => {
            prismaMock.category.findMany.mockRejectedValue(new Error("db unavailable"));

            const response = await getCategories();

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Failed to load categories",
            });
        });
    });

    describe("GET /api/products", () => {
        it("returns variant-derived prices and stock without private fields", async () => {
            const row = {
                id: "product-1",
                slug: "daily-pack",
                name: "Daily Pack",
                images: [{ url: "/uploads/pack.png" }],
                category: {
                    id: "cat-1",
                    name: "Bags",
                    slug: "bags",
                    imageUrl: null,
                },
                variants: [
                    variantRow(),
                    variantRow({
                        id: "variant-2",
                        label: "Large",
                        options: { Size: "Large" },
                        price: { toNumber: () => 52.5 },
                        stocks: 3,
                        lowStockAt: 5,
                    }),
                ],
            };
            prismaMock.$transaction.mockResolvedValue([[row], 13]);

            const response = await getProducts(request("/api/products?page=2&limit=5"));

            expect(response.status).toBe(200);
            expect(response.headers.get("cache-control")).toBe("private, no-store");
            const body = await response.json();
            expect(body).toEqual({
                items: [
                    {
                        id: "product-1",
                        slug: "daily-pack",
                        name: "Daily Pack",
                        images: [{ url: "/uploads/pack.png" }],
                        category: {
                            id: "cat-1",
                            name: "Bags",
                            slug: "bags",
                            imageUrl: null,
                        },
                        price: 42.5,
                        stocks: 10,
                        lowStockAt: 2,
                        variantCount: 2,
                    },
                ],
                meta: { page: 2, limit: 5, total: 13, totalPages: 3 },
            });
            expect(body.items[0]).not.toHaveProperty("costPrice");
            expect(body.items[0]).not.toHaveProperty("variants");
        });

        it("searches product names, variant SKUs and descriptions literally", async () => {
            prismaMock.$transaction.mockResolvedValue([[], 0]);

            await getProducts(request("/api/products?q=100%25_off"));

            expect(prismaMock.product.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        OR: [
                            { name: { contains: "100\\%\\_off", mode: "insensitive" } },
                            {
                                variants: {
                                    some: {
                                        deletedAt: null,
                                        isActive: true,
                                        sku: {
                                            contains: "100\\%\\_off",
                                            mode: "insensitive",
                                        },
                                    },
                                },
                            },
                            {
                                description: {
                                    contains: "100\\%\\_off",
                                    mode: "insensitive",
                                },
                            },
                        ],
                    }),
                }),
            );
        });

        it.each([
            ["price-asc", [{ minPrice: "asc" }, { id: "asc" }]],
            ["price-desc", [{ minPrice: "desc" }, { id: "desc" }]],
            ["name", [{ name: "asc" }, { id: "asc" }]],
            ["newest", [{ createdAt: "desc" }, { id: "desc" }]],
            ["not-a-sort", [{ createdAt: "desc" }, { id: "desc" }]],
        ])("orders products by sort=%s", async (sort, orderBy) => {
            prismaMock.$transaction.mockResolvedValue([[], 0]);

            const response = await getProducts(
                request(`/api/products?sort=${sort}`),
            );

            expect(response.status).toBe(200);
            expect(prismaMock.product.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ orderBy }),
            );
        });

        it("filters the POS catalog to active products with an in-stock variant", async () => {
            prismaMock.$transaction.mockResolvedValue([[], 0]);

            const response = await getProducts(request("/api/products?inStock=true"));

            expect(response.status).toBe(200);
            expect(prismaMock.product.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({
                        status: "ACTIVE",
                        variants: {
                            some: {
                                deletedAt: null,
                                isActive: true,
                                stocks: { gt: 0 },
                            },
                        },
                    }),
                }),
            );
        });

        it("returns the standard message error envelope on failure", async () => {
            prismaMock.$transaction.mockRejectedValue(new Error("db unavailable"));

            const response = await getProducts(request("/api/products"));

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Failed to load products",
            });
        });
    });

    describe("GET /api/products/[id]", () => {
        it("serializes the buyable variants with prices and stock", async () => {
            prismaMock.product.findFirst.mockResolvedValue({
                id: "product-1",
                slug: "daily-pack",
                name: "Daily Pack",
                description: "A durable everyday bag",
                featured: true,
                images: [{ url: "/uploads/one.png" }, { url: "/uploads/two.png" }],
                category: { id: "cat-1", name: "Bags", slug: "bags", imageUrl: null },
                variants: [
                    variantRow({ images: [{ url: "/uploads/one.png" }] }),
                    variantRow({
                        id: "variant-2",
                        label: "Large",
                        options: { Size: "Large" },
                        price: { toNumber: () => 50 },
                        stocks: 2,
                        lowStockAt: 5,
                        images: [{ url: "/uploads/two.png" }],
                    }),
                ],
            });

            const response = await getProduct(request("/api/products/daily-pack"), {
                params: Promise.resolve({ id: "daily-pack" }),
            });

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                id: "product-1",
                slug: "daily-pack",
                name: "Daily Pack",
                description: "A durable everyday bag",
                featured: true,
                price: 42.5,
                stocks: 9,
                lowStockAt: 2,
                variantCount: 2,
                images: ["/uploads/one.png", "/uploads/two.png"],
                category: { id: "cat-1", name: "Bags", slug: "bags", imageUrl: null },
                variants: [
                    {
                        id: "variant-1",
                        label: "Default",
                        options: null,
                        price: 42.5,
                        stocks: 7,
                        lowStockAt: 2,
                        isActive: true,
                        imageUrl: "/uploads/one.png",
                    },
                    {
                        id: "variant-2",
                        label: "Large",
                        options: { Size: "Large" },
                        price: 50,
                        stocks: 2,
                        lowStockAt: 5,
                        isActive: true,
                        imageUrl: "/uploads/two.png",
                    },
                ],
            });
        });

        it("returns a message envelope and 404 when the product does not exist", async () => {
            prismaMock.product.findFirst.mockResolvedValue(null);

            const response = await getProduct(request("/api/products/missing"), {
                params: Promise.resolve({ id: "missing" }),
            });

            expect(response.status).toBe(404);
            await expect(response.json()).resolves.toEqual({
                message: "Product not found",
            });
        });

        it("returns the standard message error envelope on failure", async () => {
            prismaMock.product.findFirst.mockRejectedValue(new Error("db unavailable"));

            const response = await getProduct(request("/api/products/daily-pack"), {
                params: Promise.resolve({ id: "daily-pack" }),
            });

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Failed to load product",
            });
        });
    });
});
