import { requireAdmin } from "@/features/auth/session";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

const json = (body: unknown, status = 200) =>
    NextResponse.json(body, { status, headers: NO_STORE });

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const { number: raw } = await params;
    const number = Number(raw);

    // must be a valid Int column value, or Prisma throws
    if (!Number.isInteger(number) || number < 1 || number > 2_147_483_647) {
        return json({ message: "Order not found" }, 404);
    }

    try {
        const order = await prisma.order.findUnique({
            where: { number },
            select: {
                id: true,
                number: true,
                status: true,
                total: true,
                createdAt: true,
                updatedAt: true,
                reviewedAt: true,
                reviewedBy: { select: { name: true } },
                items: {
                    orderBy: { productName: "asc" },
                    select: {
                        id: true,
                        productName: true,
                        productSku: true,
                        unitPrice: true,
                        quantity: true,
                        lineTotal: true,
                        // null when the product was deleted
                        product: {
                            select: {
                                slug: true,
                                deletedAt: true,
                                images: {
                                    orderBy: { position: "asc" },
                                    take: 1,
                                    select: { url: true },
                                },
                            },
                        },
                    },
                },
            },
        });

        if (!order) return json({ message: "Order not found" }, 404);

        return json({
            ...order,
            total: Number(order.total), // Decimal -> number
            items: order.items.map(
                ({ product, unitPrice, lineTotal, ...item }) => ({
                    ...item,
                    unitPrice: Number(unitPrice),
                    lineTotal: Number(lineTotal),
                    // soft-deleted products are treated as removed
                    product:
                        product && !product.deletedAt
                            ? {
                                  slug: product.slug,
                                  imageUrl: product.images[0]?.url ?? null,
                              }
                            : null,
                }),
            ),
        });
    } catch (e) {
        console.error("[GET /admin/orders/:number]", e);
        return json({ message: "Something went wrong" }, 500);
    }
}
