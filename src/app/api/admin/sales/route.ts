import { requireAdmin } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(searchParams, {
        defaultLimit: 20,
        maxLimit: 100,
    });
    const search = searchParams.get("search")?.trim().slice(0, 100);
    const number = Number(search?.replace(/^#/, ""));
    const validNumber =
        Number.isInteger(number) && number > 0 && number <= 2_147_483_647;
    const where: Prisma.OrderWhereInput = {
        status: "COMPLETED",
        ...(search && {
            OR: [
                ...(validNumber ? [{ number }] : []),
                {
                    customerName: {
                        contains: search,
                        mode: "insensitive" as const,
                    },
                },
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
                    source: true,
                    total: true,
                    createdAt: true,
                    customerName: true,
                    items: { select: { id: true } },
                    stockMovements: {
                        where: { type: "RETURN" },
                        take: 1,
                        select: { id: true },
                    },
                },
            }),
            prisma.order.count({ where }),
        ]);

        return json({
            items: rows.map(
                ({ total: orderTotal, items, stockMovements, ...order }) => ({
                    ...order,
                    total: Number(orderTotal),
                    itemCount: items.length,
                    saleState:
                        order.status === "CANCELLED"
                            ? "VOIDED"
                            : stockMovements.length > 0
                              ? "RETURNED"
                              : "COMPLETED",
                }),
            ),
            meta: buildMeta(page, limit, total),
        });
    } catch (error) {
        console.error("[GET /api/admin/sales]", error);
        return json({ message: "Failed to load sales" }, 500);
    }
}
