import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    try {
        const movements = await prisma.stockMovement.findMany({
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 5,
            select: {
                id: true,
                type: true,
                delta: true,
                stockAfter: true,
                createdAt: true,
                product: { select: { name: true, slug: true } },
                createdBy: { select: { name: true } },
            },
        });

        return json(movements);
    } catch (e) {
        console.error("[GET /admin/dashboard/recent-stock-activity]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
