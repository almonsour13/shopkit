import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const orderValidateSchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                quantity: z.number().int().min(1).max(99),
            }),
        )
        .min(1)
        .max(50),
});

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/order/validate" });
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json({ message: "Invalid JSON body" }, 400);
    }

    const parsed = orderValidateSchema.safeParse(body);
    if (!parsed.success) {
        return json({ message: "Invalid order data" }, 400);
    }

    try {
        const rows = await prisma.product.findMany({
            where: {
                id: { in: parsed.data.items.map((i) => i.id) },
                status: "ACTIVE",
                deletedAt: null,
            },
            select: { id: true, name: true, price: true, stocks: true },
        });

        return json({
            products: rows.map((p) => ({ ...p, price: Number(p.price) })),
        });
    } catch (error) {
        log.error("Failed to validate order", {
            error,
            itemCount: parsed.data.items.length,
        });
        return json({ message: "Failed to verify order" }, 500);
    }
}
