import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    try {
        const items = await prisma.product.findMany({
            where: {
                deletedAt: null,
                stocks: { lte: prisma.product.fields.lowStockAt },
            },
            orderBy: [{ stocks: "asc" }, { name: "asc" }],
            take: 5,
            select: {
                id: true,
                slug: true,
                name: true,
                stocks: true,
                lowStockAt: true,
            },
        });

        return json(items);
    } catch (e) {
        console.error("[GET /admin/dashboard/inventory-attention]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
