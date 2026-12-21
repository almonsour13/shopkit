import { orderProductSelect, pickOrderVariant } from "@/server/order-variants";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const orderValidateSchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                variantId: z.string().min(1).nullable().optional(),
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
                id: { in: parsed.data.items.map((item) => item.id) },
                status: "ACTIVE",
                deletedAt: null,
            },
            select: orderProductSelect,
        });
        const productsById = new Map(rows.map((row) => [row.id, row]));

        return json({
            // Same order as the request items, so the cart can reconcile 1:1.
            products: parsed.data.items.map((item) => {
                const product = productsById.get(item.id);
                const choice = pickOrderVariant(product, item.variantId);
                if (!choice.ok) {
                    return {
                        id: item.id,
                        variantId: item.variantId ?? null,
                        variantLabel: null,
                        name: product?.name ?? "",
                        price: 0,
                        stocks: 0,
                        available: false,
                    };
                }
                return {
                    id: product!.id,
                    variantId: choice.variant.id,
                    variantLabel: choice.variant.label,
                    name: product!.name,
                    price: choice.variant.price.toNumber(),
                    stocks: choice.variant.stocks,
                    available: true,
                };
            }),
        });
    } catch (error) {
        log.error("Failed to validate order", {
            error,
            itemCount: parsed.data.items.length,
        });
        return json({ message: "Failed to verify order" }, 500);
    }
}
