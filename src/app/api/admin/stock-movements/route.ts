import { STOCK_MOVEMENT_TYPES } from "@/features/admin/inventory/constants";
import { requirePermission } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const querySchema = z.object({
    type: z.enum(STOCK_MOVEMENT_TYPES).optional(),
    search: z.string().trim().max(100).default(""),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(req: Request) {
    const log = logger.child({ route: "GET /api/admin/stock-movements" });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
    if (!parsed.success) return json({ message: parsed.error.issues[0].message }, 400);
    const { type, search, page, pageSize } = parsed.data;

    const where: Prisma.StockMovementWhereInput = {
        ...(type && { type }),
        ...(search && {
            OR: [
                { variant: { product: { name: { contains: search, mode: "insensitive" } } } },
                { variant: { sku: { contains: search, mode: "insensitive" } } },
                { variant: { label: { contains: search, mode: "insensitive" } } },
                { note: { contains: search, mode: "insensitive" } },
                { order: { number: Number.isInteger(Number(search.replace(/^#/, ""))) ? Number(search.replace(/^#/, "")) : -1 } },
            ],
        }),
    };

    try {
        const [rows, total, groups] = await Promise.all([
            prisma.stockMovement.findMany({
                where,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: {
                    id: true,
                    type: true,
                    delta: true,
                    stockAfter: true,
                    note: true,
                    createdAt: true,
                    variant: {
                        select: {
                            id: true,
                            label: true,
                            sku: true,
                            product: { select: { name: true, slug: true, deletedAt: true } },
                        },
                    },
                    order: { select: { number: true } },
                    createdBy: { select: { name: true } },
                },
            }),
            prisma.stockMovement.count({ where }),
            prisma.stockMovement.groupBy({
                by: ["type"],
                _count: { _all: true },
            }),
        ]);

        const counts = Object.fromEntries(
            STOCK_MOVEMENT_TYPES.map((movementType) => [
                movementType,
                groups.find((group) => group.type === movementType)?._count._all ?? 0,
            ]),
        ) as Record<(typeof STOCK_MOVEMENT_TYPES)[number], number>;

        return json({
            data: rows.map(({ variant, order, ...movement }) => ({
                ...movement,
                product: {
                    name: variant.product.name,
                    sku: variant.sku,
                    slug: variant.product.deletedAt ? null : variant.product.slug,
                },
                variant: {
                    id: variant.id,
                    label: variant.label,
                },
                order: order ? { number: order.number } : null,
            })),
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
            summary: {
                total: Object.values(counts).reduce((a, b) => a + b, 0),
                ...counts,
            },
        });
    } catch (error) {
        log.error("Failed to load stock movements", { error, page, pageSize });
        return json({ message: "Something went wrong" }, 500);
    }
}
