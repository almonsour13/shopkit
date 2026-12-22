import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";
import { canAccessOwnedRecord } from "@/server/infrastructure/record-scope";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ number: string }> },
) {
    const log = logger.child({ route: "GET /api/admin/sales/:number" });
    const access = await requirePermission("sales.view");
    if (!access.ok) return access.response;

    const number = Number((await params).number);
    if (!Number.isInteger(number) || number < 1 || number > 2_147_483_647) {
        return json({ message: "Sale not found" }, 404);
    }

    try {
        const sale = await prisma.order.findFirst({
            // Include voided records so the detail page can display their audit history.
            where: { number, status: { in: ["COMPLETED", "VOIDED", "CANCELLED"] } },
            select: {
                id: true,
                createdById: true,
                reviewedById: true,
                number: true,
                status: true,
                source: true,
                total: true,
                createdAt: true,
                updatedAt: true,
                customerName: true,
                customerContact: true,
                note: true,
                voidReason: true,
                returnedAt: true, // saleState now reads this column
                reviewedAt: true,
                reviewedBy: { select: { name: true } },
                items: {
                    orderBy: { productName: "asc" },
                    select: {
                        id: true,
                        productName: true,
                        productSku: true,
                        variantId: true,
                        variantLabel: true,
                        unitPrice: true,
                        quantity: true,
                        lineTotal: true,
                        unitCost: true,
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
                        variant: {
                            select: { stocks: true },
                        },
                    },
                },
                stockMovements: {
                    where: {
                        OR: [{ type: "RETURN" }, { type: "ADJUSTMENT" }],
                    },
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: {
                        type: true,
                        createdAt: true,
                        createdBy: { select: { name: true } },
                    },
                },
            },
        });

        if (!sale || !canAccessOwnedRecord(access.admin, sale.createdById, sale.reviewedById)) return json({ message: "Sale not found" }, 404);

        const { stockMovements, total, items, returnedAt, createdById: _createdById, ...details } = sale; // returnedAt kept out of the response
        const saleTotal = Number(total);
        const cost =
            Math.round(
                items.reduce(
                    (sum, item) => sum + item.quantity * Number(item.unitCost),
                    0,
                ) * 100,
            ) / 100;
        const profit = Math.round((saleTotal - cost) * 100) / 100;

        return json({
            ...details,
            total: saleTotal,
            cost,
            profit,
            saleState:
                // voids now use the VOIDED status (CANCELLED kept for legacy rows)
                sale.status === "VOIDED" || sale.status === "CANCELLED"
                    ? "VOIDED"
                    : returnedAt // same source of truth as revenue queries
                      ? "RETURNED"
                      : "COMPLETED",
            auditEvent: stockMovements[0]
                ? {
                      action:
                          stockMovements[0].type === "RETURN"
                              ? "RETURN"
                              : "VOID",
                      createdAt: stockMovements[0].createdAt,
                      createdBy: stockMovements[0].createdBy?.name ?? null,
                  }
                : null,
            itemCount: items.length,
            items: items.map(
                ({ product, variant, unitPrice, lineTotal, ...item }) => ({
                    ...item,
                    unitPrice: Number(unitPrice),
                    lineTotal: Number(lineTotal),
                    product:
                        product && !product.deletedAt
                            ? {
                                  slug: product.slug,
                                  stocks: variant?.stocks ?? 0,
                                  imageUrl: product.images[0]?.url ?? null,
                              }
                            : null,
                }),
            ),
        });
    } catch (error) {
        log.error("Failed to load sale", { error, saleNumber: number });
        return json({ message: "Failed to load sale" }, 500);
    }
}
