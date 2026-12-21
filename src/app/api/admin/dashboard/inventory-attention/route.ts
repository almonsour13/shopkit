import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/dashboard/inventory-attention" });
    const access = await requirePermission("dashboard.view");
    if (!access.ok) return access.response;

    try {
        const variants = await prisma.productVariant.findMany({
            where: {
                deletedAt: null,
                product: { deletedAt: null },
                stocks: { lte: prisma.productVariant.fields.lowStockAt },
            },
            orderBy: [
                { stocks: "asc" },
                { product: { name: "asc" } },
                { position: "asc" },
            ],
            take: 5,
            select: {
                id: true,
                productId: true,
                label: true,
                sku: true,
                stocks: true,
                lowStockAt: true,
                product: { select: { slug: true, name: true } },
            },
        });

        return json(
            variants.map((variant) => ({
                id: variant.id,
                variantId: variant.id,
                productId: variant.productId,
                slug: variant.product.slug,
                name: variant.product.name,
                variantLabel: variant.label,
                sku: variant.sku,
                stocks: variant.stocks,
                lowStockAt: variant.lowStockAt,
            })),
        );
    } catch (e) {
        log.error("Failed to load inventory attention", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
