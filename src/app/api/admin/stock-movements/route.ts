import { STOCK_MOVEMENT_TYPES } from "@/features/admin/inventory/constants";
import { requireAdmin } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client"; // adjust to your generator output
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const querySchema = z.object({
    type: z.enum(STOCK_MOVEMENT_TYPES).optional(),
    search: z.string().trim().max(100).default(""),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(req: Request) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const parsed = querySchema.safeParse(
        Object.fromEntries(new URL(req.url).searchParams),
    );
    if (!parsed.success) {
        return json({ message: parsed.error.issues[0].message }, 400);
    }
    const { type, search, page, pageSize } = parsed.data;

    const where: Prisma.StockMovementWhereInput = {
        ...(type && { type }),
        ...(search && {
            OR: [
                {
                    product: {
                        name: { contains: search, mode: "insensitive" },
                    },
                },
                { product: { sku: { contains: search, mode: "insensitive" } } },
                { note: { contains: search, mode: "insensitive" } },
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
                    product: {
                        select: {
                            name: true,
                            slug: true,
                            sku: true,
                            deletedAt: true,
                        },
                    },
                    createdBy: { select: { name: true } },
                },
            }),
            prisma.stockMovement.count({ where }),
            // summary ignores the search and the selected type
            prisma.stockMovement.groupBy({
                by: ["type"],
                _count: { _all: true },
            }),
        ]);

        const counts = Object.fromEntries(
            STOCK_MOVEMENT_TYPES.map((t) => [
                t,
                groups.find((g) => g.type === t)?._count._all ?? 0,
            ]),
        ) as Record<(typeof STOCK_MOVEMENT_TYPES)[number], number>;

        return json({
            data: rows.map(({ product, ...m }) => ({
                ...m,
                product: {
                    name: product.name,
                    sku: product.sku,
                    // soft-deleted products are shown but not linked
                    slug: product.deletedAt ? null : product.slug,
                },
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
    } catch (e) {
        console.error("[GET /admin/stock-movements]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
