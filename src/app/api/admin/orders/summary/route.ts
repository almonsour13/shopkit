import { requireAdmin } from "@/features/auth/session";
import { prisma } from "@/shared/lib/prisma";
import { ORDER_STATUSES } from "@/shared/types";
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
        const orderCounts = await prisma.order.groupBy({
            by: ["status"],
            _count: {
                _all: true,
            },
        });

        const counts = Object.fromEntries(
            orderCounts.map(({ status, _count }) => [status, _count._all]),
        );

        const summary = Object.fromEntries(
            ORDER_STATUSES.map((status) => [status, counts[status] ?? 0]),
        );

        return NextResponse.json(
            {
                data: {
                    total: Object.values(summary).reduce(
                        (total, count) => total + count,
                        0,
                    ),
                    ...summary,
                },
            },
            { headers: NO_STORE },
        );
    } catch (error) {
        console.error("[GET /admin/orders/summary]", error);

        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500, headers: NO_STORE },
        );
    }
}
