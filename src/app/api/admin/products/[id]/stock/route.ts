import { recordAudit } from "@/features/admin/audit-log/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";
import { z } from "zod";

interface RouteContext {
    params: Promise<{ id: string }>;
}

const reasonSchema = z.string().trim().min(1).max(200);
const stockSchema = z.union([
    z.object({
        amount: z.number().int().positive(),
        note: reasonSchema,
    }),
    z.object({
        countedStock: z.number().int().min(0),
        expectedStock: z.number().int().min(0),
        note: reasonSchema,
    }),
]);

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const log = logger.child({ route: "PATCH /api/admin/products/:id/stock" });
    const access = await requirePermission("inventory.manage");
    if (!access.ok) return access.response;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json({ message: "Invalid JSON body" }, { status: 400, headers: NO_STORE });
    }

    const parsed = stockSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { message: "Enter a valid quantity and an adjustment reason (maximum 200 characters)." },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await prisma.product.findFirst({
            where: { OR: [{ id }, { slug: id }], deletedAt: null },
            select: { id: true, name: true, sku: true, stocks: true },
        });
        if (!product) {
            return json({ message: "Product not found" }, { status: 404, headers: NO_STORE });
        }

        const auditData = "countedStock" in parsed.data ? parsed.data : null;
        const restockData = "amount" in parsed.data ? parsed.data : null;
        const updated = await prisma.$transaction(async (transaction) => {
            const result = await transaction.product.updateMany({
                where: {
                    id: product.id,
                    deletedAt: null,
                    ...(auditData ? { stocks: auditData.expectedStock } : {}),
                },
                data: {
                    stocks: auditData
                        ? auditData.countedStock
                        : { increment: restockData!.amount },
                },
            });
            if (result.count !== 1) return null;

            const nextStock = auditData
                ? auditData.countedStock
                : (await transaction.product.findUnique({
                      where: { id: product.id },
                      select: { stocks: true },
                  }))!.stocks;
            const delta = auditData
                ? nextStock - auditData.expectedStock
                : restockData!.amount;

            if (delta !== 0) {
                await transaction.stockMovement.create({
                    data: {
                        productId: product.id,
                        type: auditData ? "ADJUSTMENT" : "RESTOCK",
                        delta,
                        stockAfter: nextStock,
                        note: parsed.data.note,
                        createdById: access.admin.id,
                    },
                });

                await recordAudit(transaction, access.admin, {
                    action: auditData ? "inventory.counted" : "inventory.restocked",
                    entityType: "Product",
                    entityId: product.id,
                    summary: auditData
                        ? `Counted ${product.name}: ${auditData.expectedStock} → ${auditData.countedStock}`
                        : `Added ${restockData!.amount} units of ${product.name}`,
                    metadata: {
                        sku: product.sku,
                        previousStock: nextStock - delta,
                        stockAfter: nextStock,
                        delta,
                        note: parsed.data.note,
                    },
                });
            }
            return { stocks: nextStock };
        });

        if (!updated) {
            log.warn("Stock update skipped", {
                productId: product.id,
                mode: auditData ? "count" : "restock",
            });
            return json(
                {
                    message: auditData
                        ? "Stock changed since this count began. Refresh and recount."
                        : "Product not found",
                },
                { status: auditData ? 409 : 404, headers: NO_STORE },
            );
        }
        log.info("Stock updated", {
            productId: product.id,
            mode: auditData ? "count" : "restock",
            stocks: updated.stocks,
        });
        return json(updated, { headers: NO_STORE });
    } catch (error) {
        log.error("Failed to update stock", { error });
        return json({ message: "Failed to update stock" }, { status: 500, headers: NO_STORE });
    }
}
