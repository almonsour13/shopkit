import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { productInputSchema } from "@/features/admin/products/schema";
import { ProductStatus, Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.get("limit")) || 25));
    const search = params.get("search")?.trim().slice(0, 100);
    const status = Object.values(ProductStatus).find(
        (value) => value === params.get("status"),
    );
    const where: Prisma.ProductWhereInput = {
        deletedAt: null,
        ...(status ? { status } : {}),
        ...(search
            ? {
                  OR: [
                      { name: { contains: search, mode: "insensitive" } },
                      { sku: { contains: search, mode: "insensitive" } },
                  ],
              }
            : {}),
    };

    try {
        const [items, total] = await prisma.$transaction([
            prisma.product.findMany({
                where,
                include: {
                    category: { select: { id: true, name: true } },
                },
                orderBy: { updatedAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.product.count({ where }),
        ]);
        return NextResponse.json({
            items: items.map((item) => ({
                ...item,
                price: Number(item.price),
                costPrice: Number(item.costPrice),
            })),
            meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
        });
    } catch (error) {
        console.error("GET /api/admin/products:", error);
        return NextResponse.json({ error: "Unable to load products." }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);

    try {
        const product = await prisma.product.create({
            data: {
                ...parsed.data,
                description: parsed.data.description || null,
                categoryId: parsed.data.categoryId || null,
                createdById: access.user.id,
            },
        });
        return NextResponse.json(
            { ...product, price: Number(product.price), costPrice: Number(product.costPrice) },
            { status: 201 },
        );
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "A product with that SKU or slug already exists." },
                { status: 409 },
            );
        }
        console.error("POST /api/admin/products:", error);
        return NextResponse.json({ error: "Unable to create product." }, { status: 500 });
    }
}
