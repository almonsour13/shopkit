import { requireAdminAccess } from "@/features/admin/auth/access";
import { orderStatusUpdateSchema } from "@/features/admin/orders/schema";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";

type OrderRouteContext = RouteContext<"/api/admin/orders/[id]">;

class InsufficientStockError extends Error {}

export async function GET(_request: Request, { params }: OrderRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    try {
        const order = await prisma.order.findUnique({
            where: { id },
            include: { items: { orderBy: { id: "asc" } } },
        });
        if (!order) {
            return NextResponse.json({ error: "Order not found." }, { status: 404 });
        }
        return NextResponse.json({
            ...order,
            total: Number(order.total),
            items: order.items.map((item) => ({
                ...item,
                unitPrice: Number(item.unitPrice),
                lineTotal: Number(item.lineTotal),
            })),
        });
    } catch (error) {
        console.error("GET /api/admin/orders/[id]:", error);
        return NextResponse.json({ error: "Unable to load order." }, { status: 500 });
    }
}

export async function PATCH(request: Request, { params }: OrderRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Choose an order decision.",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const outcome = await prisma.$transaction(async (transaction) => {
            const order = await transaction.order.findUnique({
                where: { id },
                include: { items: true },
            });
            if (!order) return "missing" as const;
            if (order.status !== "PENDING") return "already-decided" as const;

            if (parsed.data.status === "APPROVED") {
                for (const item of order.items) {
                    if (!item.productId) throw new InsufficientStockError();
                    const updated = await transaction.product.updateMany({
                        where: {
                            id: item.productId,
                            stocks: { gte: item.quantity },
                        },
                        data: { stocks: { decrement: item.quantity } },
                    });
                    if (updated.count !== 1) throw new InsufficientStockError();
                }
            }

            await transaction.order.update({
                where: { id },
                data: { status: parsed.data.status },
            });
            return "updated" as const;
        });

        if (outcome === "missing") {
            return NextResponse.json({ error: "Order not found." }, { status: 404 });
        }
        if (outcome === "already-decided") {
            return NextResponse.json(
                { error: "Only pending orders can be approved or rejected." },
                { status: 409 },
            );
        }
        return NextResponse.json({ ok: true, status: parsed.data.status });
    } catch (error) {
        if (error instanceof InsufficientStockError) {
            return NextResponse.json(
                { error: "Stock changed or a product was removed; the order was not approved." },
                { status: 409 },
            );
        }
        console.error("PATCH /api/admin/orders/[id]:", error);
        return NextResponse.json({ error: "Unable to update order." }, { status: 500 });
    }
}
