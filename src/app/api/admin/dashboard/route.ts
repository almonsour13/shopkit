import { requireAdminAccess } from "@/features/admin/auth/access";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    try {
        const [products, categories, pendingOrders, adminUsers] = await prisma.$transaction([
            prisma.product.count({ where: { deletedAt: null } }),
            prisma.category.count(),
            prisma.order.count({ where: { status: "PENDING" } }),
            prisma.user.count({ where: { isAdmin: true } }),
        ]);
        return NextResponse.json({ products, categories, pendingOrders, adminUsers });
    } catch (error) {
        console.error("GET /api/admin/dashboard:", error);
        return NextResponse.json({ error: "Unable to load dashboard." }, { status: 500 });
    }
}
