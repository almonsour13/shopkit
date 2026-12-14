import type { Prisma } from "@/generated/prisma/client";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { prisma } from "@/shared/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const publicSelect = {
    id: true,
    slug: true,
    name: true,
    price: true,
    stocks: true,
    images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
    category: { select: { id: true, name: true, slug: true, imageUrl: true } },
} satisfies Prisma.ProductSelect;

export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;

    const { page, limit, skip } = parsePagination(sp, {
        defaultLimit: 12,
        maxLimit: 48,
    });
    const search = (sp.get("q") ?? sp.get("search"))?.trim().slice(0, 100);
    const categoryIdentifier = sp.get("category")?.trim() || undefined;
    const featured = sp.get("featured") === "true";

    const where: Prisma.ProductWhereInput = {
        status: "ACTIVE",
        deletedAt: null,

        ...(categoryIdentifier
            ? {
                  category: {
                      is: {
                          OR: [
                              { id: categoryIdentifier },
                              { slug: categoryIdentifier },
                          ],
                      },
                  },
              }
            : {}),

        ...(featured ? { featured: true } : {}),

        ...(search
            ? {
                  OR: [
                      { name: { contains: search, mode: "insensitive" } },
                      { sku: { contains: search, mode: "insensitive" } },
                      {
                          description: {
                              contains: search,
                              mode: "insensitive",
                          },
                      },
                  ],
              }
            : {}),
    };

    try {
        const [rows, total] = await prisma.$transaction([
            prisma.product.findMany({
                where,
                select: publicSelect,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip,
                take: limit,
            }),
            prisma.product.count({ where }),
        ]);

        const items = rows.map((p) => ({ ...p, price: p.price.toNumber() }));

        return NextResponse.json({
            items,
            meta: buildMeta(page, limit, total),
        });
    } catch (e) {
        console.error("[GET /api/products]", e);
        return NextResponse.json(
            { message: "Failed to load products" },
            { status: 500 },
        );
    }
}
