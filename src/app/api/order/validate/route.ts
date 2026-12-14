import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";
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
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid JSON body" },
            { status: 400 },
        );
    }

    const parsed = orderValidateSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { message: "Invalid order data" },
            { status: 400 },
        );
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

        return NextResponse.json({
            products: rows.map((p) => ({ ...p, price: Number(p.price) })),
        });
    } catch (error) {
        console.error("POST /api/order/validate:", error);
        return NextResponse.json(
            { message: "Failed to verify order" },
            { status: 500 },
        );
    }
}
