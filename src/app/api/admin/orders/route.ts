import { ORDER_STATUSES } from "@/features/admin/orders/constants";
import { createWalkInOrderSchema } from "@/features/admin/orders/schema";
import {
    createWalkInOrder,
    WalkInOrderStockConflict,
} from "@/features/admin/orders/server";
import { requireAdmin } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { NextRequest } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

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
    const date = sp.get("date");
    const dateStart = date ? new Date(`${date}T00:00:00.000Z`) : null;
    if (
        date &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(dateStart?.getTime()) ||
            dateStart?.toISOString().slice(0, 10) !== date)
    ) {
        return json({ message: "Invalid date filter" }, 400);
    }
    const dateEnd = dateStart
        ? new Date(dateStart.getTime() + 86_400_000)
        : null;

    // "1042" or "#1042" matches the order number (must fit an Int column)
    const number = Number(search?.replace(/^#/, ""));
    const validNumber =
        Number.isInteger(number) && number > 0 && number <= 2_147_483_647;

    const where: Prisma.OrderWhereInput = {
        ...(status && { status }),
        ...(dateStart &&
            dateEnd && { createdAt: { gte: dateStart, lt: dateEnd } }),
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
                    source: true,
                    total: true,
                    createdAt: true,
                    reviewedAt: true,
                    returnedAt: true,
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

export async function POST(request: Request) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body" },
            { status: 400, headers: NO_STORE },
        );
    }

    const parsed = createWalkInOrderSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid order data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const order = await createWalkInOrder(parsed.data, admin.id);
        return json(order, { status: 201, headers: NO_STORE });
    } catch (error) {
        if (error instanceof WalkInOrderStockConflict) {
            return json(
                { message: error.message },
                { status: 409, headers: NO_STORE },
            );
        }
        console.error("[POST /api/admin/orders]", error);
        return json(
            { message: "Unable to complete this sale. Please try again." },
            { status: 500, headers: NO_STORE },
        );
    }
}
