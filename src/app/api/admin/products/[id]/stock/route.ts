import { requireAdmin } from "@/features/auth/session";
import { json } from "@/shared/lib/http";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest } from "next/server";
import { z } from "zod";

interface RouteContext {
    params: Promise<{
        id: string;
    }>;
}

const stockSchema = z.object({
    amount: z.number().int().positive(),
});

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

        const updated = await prisma.$transaction(async (transaction) => {
            const nextStock = product.stocks + parsed.data.amount;
            await transaction.product.update({
                where: { id: product.id },
                data: { stocks: nextStock },
            });
            await transaction.stockMovement.create({
                data: {
                    productId: product.id,
                    type: "RESTOCK",
                    delta: parsed.data.amount,
                    stockAfter: nextStock,
                    note: "Manual stock adjustment",
                    createdById: admin.id,
                },
            });
            return { stocks: nextStock };
        });

        return json(updated, { headers: NO_STORE });
    } catch (error) {
        console.error("[PATCH /api/admin/products/[id]/stock]", error);
        return json(
            { message: "Failed to add stock" },
            { status: 500, headers: NO_STORE },
        );
    }
}
