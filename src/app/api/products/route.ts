import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;

export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;

    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(Math.max(1, Number(sp.get("limit")) || 20), 100);
    const search = sp.get("search")?.trim().slice(0, 100);
    const status = STATUSES.find((s) => s === sp.get("status"));

    const where: Prisma.ProductWhereInput = {
        deletedAt: null,
        ...(status ? { status } : {}),
        ...(search
            ? {
                  OR: [
                      { name: { contains: search, mode: "insensitive" } },
                      { sku: { contains: search, mode: "insensitive" } },
                  ],
              }
            : {}),
    };

    try {
        const [rows, total] = await prisma.$transaction([
            prisma.product.findMany({
                where,
                include: {
                    category: { select: { id: true, name: true, slug: true } },
                },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
            }),
            prisma.product.count({ where }),
        ]);

        const items = rows.map((p) => ({
            ...p,
            price: Number(p.price),
            costPrice: Number(p.costPrice),
        }));

        return NextResponse.json({
            items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            { error: "Failed to load products" },
            { status: 500 },
        );
    }
}
