import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { productInputSchema } from "@/features/admin/products/schema";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

type ProductRouteContext = RouteContext<"/api/admin/products/[id]">;

export async function GET(_request: Request, { params }: ProductRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;

    try {
        const product = await prisma.product.findFirst({
            where: { id, deletedAt: null },
            include: { category: { select: { id: true, name: true } } },
        });
        if (!product) {
            return NextResponse.json({ error: "Product not found." }, { status: 404 });
        }
        return NextResponse.json({
            ...product,
            price: Number(product.price),
            costPrice: Number(product.costPrice),
        });
    } catch (error) {
        console.error("GET /api/admin/products/[id]:", error);
        return NextResponse.json({ error: "Unable to load product." }, { status: 500 });
    }
}

export async function PATCH(request: Request, { params }: ProductRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);

    try {
        const result = await prisma.product.updateMany({
            where: { id, deletedAt: null },
            data: {
                ...parsed.data,
                description: parsed.data.description || null,
                categoryId: parsed.data.categoryId || null,
            },
        });
        if (result.count === 0) {
            return NextResponse.json({ error: "Product not found." }, { status: 404 });
        }
        const product = await prisma.product.findUniqueOrThrow({
            where: { id },
            include: { category: { select: { id: true, name: true } } },
        });
        return NextResponse.json({
            ...product,
            price: Number(product.price),
            costPrice: Number(product.costPrice),
        });
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "A product with that SKU or slug already exists." },
                { status: 409 },
            );
        }
        console.error("PATCH /api/admin/products/[id]:", error);
        return NextResponse.json({ error: "Unable to update product." }, { status: 500 });
    }
}

export async function DELETE(_request: Request, { params }: ProductRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;

    try {
        const result = await prisma.product.updateMany({
            where: { id, deletedAt: null },
            data: { deletedAt: new Date(), status: "ARCHIVED" },
        });
        if (result.count === 0) {
            return NextResponse.json({ error: "Product not found." }, { status: 404 });
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/products/[id]:", error);
        return NextResponse.json({ error: "Unable to archive product." }, { status: 500 });
    }
}
