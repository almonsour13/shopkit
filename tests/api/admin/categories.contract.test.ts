import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { authMock, categoryMock, productMock, auditMock } = vi.hoisted(() => ({
    authMock: { requirePermission: vi.fn() },
    productMock: { count: vi.fn() },
    categoryMock: {
        create: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
    },
    auditMock: { create: vi.fn().mockResolvedValue({}) },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => authMock);
vi.mock("@/server/infrastructure/prisma", () => ({
    prisma: { category: categoryMock, product: productMock, auditLog: auditMock },
}));

import {
    GET as getAdminCategories,
    POST as createAdminCategory,
} from "@/app/api/admin/categories/route";

const request = (init?: ConstructorParameters<typeof NextRequest>[1]) =>
    new NextRequest("http://localhost/api/admin/categories", init);
const admin = { id: "admin-1", name: "Store Admin", username: "admin" };

beforeEach(() => {
    vi.clearAllMocks();
    authMock.requirePermission.mockResolvedValue({ ok: true, admin: admin });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("admin category API response contracts", () => {
    describe("GET /api/admin/categories", () => {
        it("returns 401 with the standard unauthorized envelope", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await getAdminCategories();

            expect(response.status).toBe(401);
            await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
        });

        it("returns categories in an items envelope with product counts", async () => {
            productMock.count.mockResolvedValue(3);
            categoryMock.findMany.mockResolvedValue([
                {
                    id: "category-1",
                    name: "Featured",
                    slug: "featured",
                    imageUrl: null,
                    _count: { products: 4 },
                },
            ]);

            const response = await getAdminCategories();

            expect(response.status).toBe(200);
            await expect(response.json()).resolves.toEqual({
                items: [
                    {
                        id: "category-1",
                        name: "Featured",
                        slug: "featured",
                        imageUrl: null,
                        productCount: 4,
                    },
                ],
                // products that currently have no category
                uncategorizedCount: 3,
            });
            expect(productMock.count).toHaveBeenCalledWith({
                where: { categoryId: null, deletedAt: null },
            });
        });

        it("returns a message envelope when category loading fails", async () => {
            categoryMock.findMany.mockRejectedValue(new Error("db unavailable"));

            const response = await getAdminCategories();

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Something went wrong",
            });
        });
    });

    describe("POST /api/admin/categories", () => {
        it("returns 401 and does not create a category when unauthenticated", async () => {
            authMock.requirePermission.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

            const response = await createAdminCategory(
                request({
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ name: "Featured" }),
                }),
            );

            expect(response.status).toBe(401);
            await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
            expect(categoryMock.create).not.toHaveBeenCalled();
        });

        it("returns the validation message for malformed category input", async () => {
            const response = await createAdminCategory(
                request({
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ name: "!!!" }),
                }),
            );

            expect(response.status).toBe(400);
            await expect(response.json()).resolves.toEqual({
                message: "Use at least one letter or number",
            });
        });

        it("returns 409 when a case-insensitive duplicate exists", async () => {
            categoryMock.findFirst.mockResolvedValue({ id: "existing-category" });

            const response = await createAdminCategory(
                request({
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ name: "Featured" }),
                }),
            );

            expect(response.status).toBe(409);
            await expect(response.json()).resolves.toEqual({
                message: "A category with this name already exists",
            });
            expect(categoryMock.create).not.toHaveBeenCalled();
        });

        it("creates a category and picks an available slug", async () => {
            categoryMock.findFirst.mockResolvedValue(null);
            categoryMock.findMany.mockResolvedValue([{ slug: "featured" }]);
            categoryMock.create.mockResolvedValue({
                id: "category-2",
                name: "Featured",
                slug: "featured-2",
                imageUrl: null,
                _count: { products: 0 },
            });

            const response = await createAdminCategory(
                request({
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ name: " Featured " }),
                }),
            );

            expect(response.status).toBe(201);
            await expect(response.json()).resolves.toEqual({
                id: "category-2",
                name: "Featured",
                slug: "featured-2",
                imageUrl: null,
                productCount: 0,
            });
            expect(categoryMock.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: { name: "Featured", slug: "featured-2" },
                }),
            );
        });

        it("returns a message envelope when creation fails", async () => {
            categoryMock.findFirst.mockResolvedValue(null);
            categoryMock.findMany.mockRejectedValue(new Error("db unavailable"));

            const response = await createAdminCategory(
                request({
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ name: "Featured" }),
                }),
            );

            expect(response.status).toBe(500);
            await expect(response.json()).resolves.toEqual({
                message: "Something went wrong",
            });
        });
    });
});
