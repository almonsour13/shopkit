import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { categoryInputSchema } from "@/features/admin/categories/schema";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    try {
        const items = await prisma.category.findMany({
            include: { _count: { select: { products: true } } },
            orderBy: { name: "asc" },
        });
        return NextResponse.json({ items });
    } catch (error) {
        console.error("GET /api/admin/categories:", error);
        return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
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
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);

    try {
        const category = await prisma.category.create({ data: parsed.data });
        return NextResponse.json(category, { status: 201 });
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "A category with that name or slug already exists." },
                { status: 409 },
            );
        }
        console.error("POST /api/admin/categories:", error);
        return NextResponse.json({ error: "Unable to create category." }, { status: 500 });
    }
}
