import { requireAdmin } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const admin = await requireAdmin();
    if (!admin) return json({ message: "Unauthorized" }, 401);

    const { number: raw } = await params;
    const number = Number(raw);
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
                rejectionReason: true,
                completedAt: true,
                cancelledAt: true,
                voidedAt: true,
                voidReason: true,
                voidedBy: { select: { name: true } },
                returnedAt: true,
                items: {
                    orderBy: { productName: "asc" },
                    select: {
                        id: true,
                        productName: true,
                        productSku: true,
                        unitPrice: true,
                        quantity: true,
                        lineTotal: true,
                        product: {
                            select: {
                                slug: true,
                                deletedAt: true,
                                stocks: true,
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
            total: Number(order.total),
            items: order.items.map(({ product, unitPrice, lineTotal, ...item }) => ({
                ...item,
                unitPrice: Number(unitPrice),
                lineTotal: Number(lineTotal),
                product:
                    product && !product.deletedAt
                        ? {
                              slug: product.slug,
                              stocks: product.stocks,
                              imageUrl: product.images[0]?.url ?? null,
                          }
                        : null,
            })),
        });
    } catch (error) {
        console.error("[GET /admin/orders/:number]", error);
        return json({ message: "Something went wrong" }, 500);
    }
}
