import { ORDER_STATUSES } from "@/features/admin/orders/constants";
import { requireAdmin } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const sp = request.nextUrl.searchParams;

    const { page, limit, skip } = parsePagination(sp, {
        defaultLimit: 20,
        maxLimit: 100,
    });
    const search = sp.get("search")?.trim().slice(0, 100);
    const status = ORDER_STATUSES.find((s) => s === sp.get("status"));

    // "1042" or "#1042" matches the order number (must fit an Int column)
    const number = Number(search?.replace(/^#/, ""));
    const validNumber =
        Number.isInteger(number) && number > 0 && number <= 2_147_483_647;

    const where: Prisma.OrderWhereInput = {
        ...(status && { status }),
        ...(search && {
            OR: [
                ...(validNumber ? [{ number }] : []),
                {
                    items: {
                        some: {
                            OR: [
                                {
                                    productName: {
                                        contains: search,
                                        mode: "insensitive" as const,
                                    },
                                },
                                {
                                    productSku: {
                                        contains: search,
                                        mode: "insensitive" as const,
                                    },
                                },
                            ],
                        },
                    },
                },
            ],
        }),
    };

    try {
        const [rows, total] = await prisma.$transaction([
            prisma.order.findMany({
                where,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip,
                take: limit,
                select: {
                    id: true,
                    number: true,
                    status: true,
                    total: true,
                    createdAt: true,
                    reviewedAt: true,
                    reviewedBy: { select: { name: true } },
                    _count: { select: { items: true } },
                },
            }),
            prisma.order.count({ where }),
        ]);

        return json({
            items: rows.map(({ _count, total, ...order }) => ({
                ...order,
                total: Number(total), // Decimal -> number
                itemCount: _count.items,
            })),
            meta: buildMeta(page, limit, total),
        });
    } catch (e) {
        console.error("[GET /api/admin/orders]", e);
        return json({ message: "Failed to load orders" }, 500);
    }
}
