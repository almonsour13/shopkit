import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET() {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    try {
        const orders = await prisma.order.findMany({
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: 5,
            select: {
                id: true,
                number: true,
                status: true,
                total: true,
                createdAt: true,
            },
        });

        return json(orders.map((o) => ({ ...o, total: Number(o.total) })));
    } catch (e) {
        console.error("[GET /admin/dashboard/recent-orders]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
