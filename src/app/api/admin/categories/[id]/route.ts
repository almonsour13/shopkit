import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { categoryInputSchema } from "@/features/admin/categories/schema";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

type CategoryRouteContext = RouteContext<"/api/admin/categories/[id]">;

export async function PATCH(request: Request, { params }: CategoryRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);

    try {
        const result = await prisma.category.updateMany({
            where: { id },
            data: parsed.data,
        });
        if (result.count === 0) {
            return NextResponse.json({ error: "Category not found." }, { status: 404 });
        }
        return NextResponse.json(
            await prisma.category.findUniqueOrThrow({
                where: { id },
                include: { _count: { select: { products: true } } },
            }),
        );
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "A category with that name or slug already exists." },
                { status: 409 },
            );
        }
        console.error("PATCH /api/admin/categories/[id]:", error);
        return NextResponse.json({ error: "Unable to update category." }, { status: 500 });
    }
}

export async function DELETE(_request: Request, { params }: CategoryRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    try {
        await prisma.category.delete({ where: { id } });
        return NextResponse.json({ ok: true });
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "P2025") {
            return NextResponse.json({ error: "Category not found." }, { status: 404 });
        }
        console.error("DELETE /api/admin/categories/[id]:", error);
        return NextResponse.json({ error: "Unable to delete category." }, { status: 500 });
    }
}
