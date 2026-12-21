import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    const log = logger.child({
        route: "GET /api/admin/products/:id/stock-movements",
    });
    const access = await requirePermission("inventory.view");
    if (!access.ok) return access.response;

    // Holds a slug, or an id for older links
    const { id: key } = await params;

    // Optional ?limit=, clamped to 1..MAX_LIMIT
    const raw = Number(new URL(req.url).searchParams.get("limit"));
    const limit =
        Number.isInteger(raw) && raw > 0
            ? Math.min(raw, MAX_LIMIT)
            : DEFAULT_LIMIT;

    try {
        // Resolve the product once, so the 404 check and the query agree
        const product = await prisma.product.findFirst({
            where: { OR: [{ slug: key }, { id: key }], deletedAt: null },
            select: { id: true },
        });
        if (!product) {
            return json({ message: "Product not found" }, 404);
        }

        const movements = await prisma.stockMovement.findMany({
            where: {
                variant: { productId: product.id },
            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }], // id breaks ties
            take: limit,
            select: {
                id: true,
                type: true,
                delta: true,
                stockAfter: true,
                note: true,
                createdAt: true,
                createdBy: { select: { name: true } },
                variant: { select: { id: true, label: true } },
            },
        });

        return json(
            movements.map(({ variant, ...movement }) => ({
                ...movement,
                variantId: variant.id,
                variantLabel: variant.label,
            })),
        );
    } catch (e) {
        log.error("Failed to load stock movements", { error: e, productKey: key });
        return json({ message: "Something went wrong" }, 500);
    }
}
