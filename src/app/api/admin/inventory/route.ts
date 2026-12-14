import { requireAdmin } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";

const querySchema = z.object({
    filter: z.enum(["attention", "out", "low", "all"]).default("attention"),
    search: z.string().trim().max(100).default(""),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(req: Request) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    const parsed = querySchema.safeParse(
        Object.fromEntries(new URL(req.url).searchParams),
    );
    if (!parsed.success) {
        return NextResponse.json(
            { message: parsed.error.issues[0].message },
            { status: 400 },
        );
    }
    const { filter, search, page, pageSize } = parsed.data;

    // Field references compare two columns of the same row
    const lowStockAt = prisma.product.fields.lowStockAt;

    const filters: Record<typeof filter, Prisma.ProductWhereInput> = {
        attention: { stocks: { lte: lowStockAt } },
        out: { stocks: { lte: 0 } },
        low: { stocks: { gt: 0, lte: lowStockAt } },
        all: {},
    };

    const base: Prisma.ProductWhereInput = { deletedAt: null };
    const where: Prisma.ProductWhereInput = {
        ...base,
        ...filters[filter],
        ...(search && {
            OR: [
                { name: { contains: search, mode: "insensitive" } },
                { sku: { contains: search, mode: "insensitive" } },
            ],
        }),
    };

    try {
        const [items, total, all, out, attention] = await Promise.all([
            prisma.product.findMany({
                where,
                orderBy: [{ stocks: "asc" }, { name: "asc" }, { id: "asc" }],
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: {
                    id: true,
                    slug: true,
                    name: true,
                    sku: true,
                    stocks: true,
                    lowStockAt: true,
                    status: true,
                    category: { select: { name: true } },
                    images: {
                        orderBy: { position: "asc" },
                        take: 1,
                        select: { url: true },
                    },
                },
            }),
            prisma.product.count({ where }),
            // summary ignores search and the selected filter
            prisma.product.count({ where: base }),
            prisma.product.count({ where: { ...base, ...filters.out } }),
            prisma.product.count({ where: { ...base, ...filters.attention } }),
        ]);

        return NextResponse.json({
            data: items,
            meta: {
                page,
                pageSize,
                total,
                totalPages: Math.max(1, Math.ceil(total / pageSize)),
            },
            summary: {
                total: all,
                attention,
                out,
                low: attention - out,
            },
        });
    } catch (e) {
        console.error("[GET /inventory]", e);
        return NextResponse.json(
            { message: "Something went wrong" },
            { status: 500 },
        );
    }
}
