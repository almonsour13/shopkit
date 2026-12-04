import { requireAdminAccess } from "@/features/admin/auth/access";
import { OrderStatus } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.get("limit")) || 25));
    const status = Object.values(OrderStatus).find(
        (value) => value === params.get("status"),
    );

    try {
        const [items, total] = await prisma.$transaction([
            prisma.order.findMany({
                where: status ? { status } : {},
                include: { _count: { select: { items: true } } },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.order.count({ where: status ? { status } : {} }),
        ]);
        return NextResponse.json({
            items: items.map((item) => ({
                ...item,
                total: Number(item.total),
            })),
            meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
        });
    } catch (error) {
        console.error("GET /api/admin/orders:", error);
        return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
    }
}
