import { ORDER_STATUSES } from "@/features/admin/orders/constants";
import { createWalkInOrderSchema } from "@/features/admin/orders/schema";
import {
    createWalkInOrder,
    WalkInOrderPaymentError,
    WalkInOrderSelectionError,
    WalkInOrderStockConflict,
} from "@/features/admin/orders/server";
import { requirePermission } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { NextRequest } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: NextRequest) {
    const log = logger.child({ route: "GET /api/admin/orders" });
    const access = await requirePermission("orders.view");
    if (!access.ok) return access.response;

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
        log.error("Failed to load orders", { error: e, page, limit });
        return json({ message: "Failed to load orders" }, 500);
    }
}

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/admin/orders" });
    const access = await requirePermission("pos.use");
    if (!access.ok) return access.response;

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
        const { replayed, ...order } = await createWalkInOrder(
            parsed.data,
            access.admin.id,
        );
        if (replayed) {
            log.info("Walk-in sale replayed", { orderNumber: order.number });
            return json(order, { status: 200, headers: NO_STORE });
        }
        log.info("Walk-in sale completed", {
            orderNumber: order.number,
            itemCount: parsed.data.items.length,
            total: order.total,
            paymentMethod: order.paymentMethod,
        });
        return json(order, { status: 201, headers: NO_STORE });
    } catch (error) {
        if (error instanceof WalkInOrderPaymentError) {
            return json(
                {
                    message: error.message,
                    fieldErrors: { amountTendered: [error.message] },
                },
                { status: 400, headers: NO_STORE },
            );
        }
        if (
            error instanceof WalkInOrderStockConflict ||
            error instanceof WalkInOrderSelectionError
        ) {
            log.warn("Walk-in sale rejected", { reason: error.message });
            return json(
                { message: error.message },
                { status: 409, headers: NO_STORE },
            );
        }
        log.error("Failed to complete walk-in sale", {
            error,
            itemCount: parsed.data.items.length,
        });
        return json(
            { message: "Unable to complete this sale. Please try again." },
            { status: 500, headers: NO_STORE },
        );
    }
}
