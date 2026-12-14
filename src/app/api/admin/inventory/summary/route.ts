import { requireAdmin } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET() {
    const admin = await requireAdmin();

    if (!admin) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    try {
        const baseWhere: Prisma.ProductWhereInput = {
            deletedAt: null,
        };

        const lowStockThreshold = prisma.product.fields.lowStockAt;

        const [total, outOfStock, needsAttention] = await Promise.all([
            prisma.product.count({
                where: baseWhere,
            }),
            prisma.product.count({
                where: {
                    ...baseWhere,
                    stocks: { lte: 0 },
                },
            }),
            prisma.product.count({
                where: {
                    ...baseWhere,
                    stocks: { lte: lowStockThreshold },
                },
            }),
        ]);

        return NextResponse.json(
            {
                data: {
                    total,
                    attention: needsAttention,
                    out: outOfStock,
                    low: needsAttention - outOfStock,
                },
            },
            { headers: NO_STORE },
        );
    } catch (error) {
        console.error("[GET /admin/inventory/summary]", error);

        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500, headers: NO_STORE },
        );
    }
}
