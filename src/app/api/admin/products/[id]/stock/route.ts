import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import { NextRequest } from "next/server";
import { z } from "zod";

interface RouteContext {
    params: Promise<{
        id: string;
    }>;
}

const stockSchema = z.union([
    z.object({
        amount: z.number().int().positive(),
    }),
    z.object({
        countedStock: z.number().int().min(0),
        expectedStock: z.number().int().min(0),
        note: z.string().trim().max(200).optional(),
    }),
]);

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body" },
            { status: 400, headers: NO_STORE },
        );
    }

    const parsed = stockSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            { message: "Enter a positive whole number" },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const { id } = await params;
        const product = await prisma.product.findFirst({
            where: {
                OR: [{ id }, { slug: id }],
                deletedAt: null,
            },
            select: { id: true, stocks: true },
        });

        if (!product) {
            return json(
                { message: "Product not found" },
                { status: 404, headers: NO_STORE },
            );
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
                // CHANGED: a restock now increments atomically instead of writing
                // a value computed from the earlier read (avoids lost updates)
                data: {
                    stocks: auditData
                        ? auditData.countedStock
                        : { increment: restockData!.amount },
                },
            });
            if (result.count !== 1) return null;

            // CHANGED: read back after a restock so concurrent changes are included.
            const nextStock = auditData
                ? auditData.countedStock
                : (await transaction.product.findUnique({
                      where: { id: product.id },
                      select: { stocks: true },
                  }))!.stocks;
            // CHANGED: restock delta is the requested amount, not derived from the stale read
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
                        note: auditData
                            ? auditData.note || "Stock audit count"
                            : "Manual stock adjustment",
                        createdById: admin.id,
                    },
                });
            }
            return { stocks: nextStock };
        });

        if (!updated) {
            return json(
                {
                    message: auditData
                        ? "Stock changed since this count began. Refresh and recount."
                        : "Product not found",
                },
                { status: auditData ? 409 : 404, headers: NO_STORE },
            );
        }

        return json(updated, { headers: NO_STORE });
    } catch (error) {
        console.error("[PATCH /api/admin/products/[id]/stock]", error);
        return json(
            { message: "Failed to add stock" },
            { status: 500, headers: NO_STORE },
        );
    }
}
