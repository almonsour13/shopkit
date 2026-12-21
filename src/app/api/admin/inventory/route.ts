import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { parseVariantOptions } from "@/shared/lib/variants";
import { z } from "zod";

const querySchema = z.object({
    filter: z.enum(["attention", "out", "low", "all"]).default("attention"),
    search: z.string().trim().max(100).default(""),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(req: Request) {
    const log = logger.child({ route: "GET /api/admin/inventory" });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    const parsed = querySchema.safeParse(
        Object.fromEntries(new URL(req.url).searchParams),
    );
    if (!parsed.success) {
        return json(
            { message: parsed.error.issues[0].message },
            { status: 400 },
        );
    }
    const { filter, search, page, pageSize } = parsed.data;

    // Field references compare two columns of the same row
    const lowStockAt = prisma.productVariant.fields.lowStockAt;

    const filters: Record<typeof filter, Prisma.ProductVariantWhereInput> = {
        attention: { stocks: { lte: lowStockAt } },
        out: { stocks: { lte: 0 } },
        low: { stocks: { gt: 0, lte: lowStockAt } },
        all: {},
    };

    const base: Prisma.ProductVariantWhereInput = {
        deletedAt: null,
        product: { deletedAt: null },
    };
    const where: Prisma.ProductVariantWhereInput = {
        ...base,
        ...filters[filter],
        ...(search && {
            OR: [
                {
                    product: {
                        name: { contains: search, mode: "insensitive" },
                    },
                },
                { sku: { contains: search, mode: "insensitive" } },
                { label: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    try {
        const [variants, total, all, out, attention] = await Promise.all([
            prisma.productVariant.findMany({
                where,
                orderBy: [
                    { stocks: "asc" },
                    { product: { name: "asc" } },
                    { position: "asc" },
                    { id: "asc" },
                ],
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: {
                    id: true,
                    productId: true,
                    sku: true,
                    label: true,
                    options: true,
                    stocks: true,
                    lowStockAt: true,
                    isActive: true,
                    position: true,
                    product: {
                        select: {
                            slug: true,
                            name: true,
                            status: true,
                            category: { select: { name: true } },
                            images: {
                                orderBy: { position: "asc" },
                                take: 1,
                                select: { url: true },
                            },
                        },
                    },
                },
            }),
            prisma.productVariant.count({ where }),
            // summary ignores search and the selected filter
            prisma.productVariant.count({ where: base }),
            prisma.productVariant.count({ where: { ...base, ...filters.out } }),
            prisma.productVariant.count({
                where: { ...base, ...filters.attention },
            }),
        ]);

        const items = variants.map((variant) => ({
            id: variant.id,
            variantId: variant.id,
            productId: variant.productId,
            slug: variant.product.slug,
            name: variant.product.name,
            variantLabel: variant.label,
            label: variant.label,
            options: parseVariantOptions(variant.options),
            sku: variant.sku,
            stocks: variant.stocks,
            lowStockAt: variant.lowStockAt,
            isActive: variant.isActive,
            status: variant.product.status,
            category: variant.product.category,
            images: variant.product.images,
        }));

        return json({
            data: items,
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
            summary: {
                total: all,
                attention,
                out,
                low: attention - out,
            },
        });
    } catch (e) {
        log.error("Failed to load inventory", { error: e, filter, page, pageSize });
        return json(
            { message: "Something went wrong" },
            { status: 500 },
        );
    }
}
