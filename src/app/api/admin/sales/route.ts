import { requirePermission } from "@/features/auth/session";
import { OrderSource, type Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { recordOwnerWhere } from "@/server/infrastructure/record-scope";
import { NextRequest } from "next/server";

const money = (value: number) => Math.round(value * 100) / 100;

const parseDate = (value: string | null) => {
    if (!value) return undefined;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
};

export async function GET(request: NextRequest) {
    const log = logger.child({ route: "GET /api/admin/sales" });
    const access = await requirePermission("sales.view");
    if (!access.ok) return access.response;

    const searchParams = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(searchParams, {
        defaultLimit: 20,
        maxLimit: 100,
    });

    const search = searchParams.get("search")?.trim().slice(0, 100);
    const number = Number(search?.replace(/^#/, ""));
    const validNumber =
        Number.isInteger(number) && number > 0 && number <= 2_147_483_647;

    // Only accept known enum values; anything else means "all sources".
    const sourceParam = searchParams.get("source");
    const source = Object.values(OrderSource).find((s) => s === sourceParam);

    // Voided sales are hidden unless asked for.
    const includeVoided = searchParams.get("includeVoided") === "true";

    // ISO timestamps. The client works out "today" in the shop's time zone.
    const from = parseDate(searchParams.get("from"));
    const to = parseDate(searchParams.get("to"));

    const where: Prisma.OrderWhereInput = {
        ...recordOwnerWhere(access.admin),
        status: includeVoided ? { in: ["COMPLETED", "VOIDED"] } : "COMPLETED",
        ...(source && { source }),
        // A sale's date is when it was completed, not when the order was placed.
        ...((from || to) && {
            completedAt: {
                ...(from && { gte: from }),
                ...(to && { lte: to }),
            },
        }),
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
                orderBy: [
                    { completedAt: { sort: "desc", nulls: "last" } },
                    { id: "desc" },
                ],
                skip,
                take: limit,
                select: {
                    id: true,
                    number: true,
                    status: true,
                    source: true,
                    total: true,
                    createdAt: true,
                    completedAt: true,
                    customerName: true,
                    items: { select: { quantity: true, unitCost: true } },
                    // Read the column instead of joining RETURN stock movements.
                    returnedAt: true,
                },
            }),
            prisma.order.count({ where }),
        ]);

        return json({
            items: rows.map(
                ({ total: orderTotal, items, returnedAt, ...order }) => { // returnedAt is used for saleState only, so the response shape is unchanged
                    const saleTotal = Number(orderTotal);
                    // unitCost is a snapshot taken at order time
                    const cost = items.reduce(
                        (sum, item) =>
                            sum + item.quantity * Number(item.unitCost),
                        0,
                    );

                    return {
                        ...order,
                        total: money(saleTotal),
                        cost: money(cost),
                        profit: money(saleTotal - cost),
                        itemCount: items.length,
                        // VOIDED is checked first; a void is not a return.
                        // Uses Order.returnedAt, the same column revenue queries use.
                        saleState:
                            order.status === "VOIDED"
                                ? "VOIDED"
                                : returnedAt
                                  ? "RETURNED"
                                  : "COMPLETED",
                    };
                },
            ),
            meta: buildMeta(page, limit, total),
        });
    } catch (error) {
        log.error("Failed to load sales", { error, page, limit });
        return json({ message: "Failed to load sales" }, 500);
    }
}
