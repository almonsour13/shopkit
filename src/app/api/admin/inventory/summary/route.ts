import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/inventory/summary" });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    try {
        const baseWhere: Prisma.ProductVariantWhereInput = {
            deletedAt: null,
            product: { deletedAt: null },
        };

        const lowStockThreshold = prisma.productVariant.fields.lowStockAt;

        const [total, outOfStock, needsAttention] = await Promise.all([
            prisma.productVariant.count({
                where: baseWhere,
            }),
            prisma.productVariant.count({
                where: {
                    ...baseWhere,
                    stocks: { lte: 0 },
                },
            }),
            prisma.productVariant.count({
                where: {
                    ...baseWhere,
                    stocks: { lte: lowStockThreshold },
                },
            }),
        ]);

        return json(
            {
                data: {
                    total,
                    attention: needsAttention,
                    out: outOfStock,
                    low: needsAttention - outOfStock,
                },
            },
            { headers: NO_STORE },
        );
    } catch (error) {
        log.error("Failed to load inventory summary", { error });

        return json(
            { message: "Something went wrong" },
            { status: 500, headers: NO_STORE },
        );
    }
}
