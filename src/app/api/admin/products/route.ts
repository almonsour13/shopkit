import {
    adminProductMutationSchema,
    createAdminProduct,
    serializeAdminProduct,
} from "@/features/admin/product/server";
import { requireAdmin } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { prisma } from "@/server/infrastructure/prisma";
import {
    categorySummarySelect,
    firstProductImage,
} from "@/server/infrastructure/prisma/selects";
import { NextRequest } from "next/server";

const STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;
const NO_STORE = { "Cache-Control": "private, no-store" };

// Admin list: includes costPrice and unpublished products.
export async function GET(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    const sp = request.nextUrl.searchParams;

    const { page, limit, skip } = parsePagination(sp, {
        defaultLimit: 20,
        maxLimit: 100,
    });
    const search = sp.get("search")?.trim().slice(0, 100);
    const status = STATUSES.find((s) => s === sp.get("status"));
    const categoryIdentifier = sp.get("category")?.trim() || undefined;
    const featured = sp.get("featured") === "true";

    const where: Prisma.ProductWhereInput = {
        deletedAt: null,
        ...(status ? { status } : {}),
        ...(featured ? { featured: true } : {}),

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
                include: {
                    category: { select: categorySummarySelect },
                    images: firstProductImage,
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
                // `id` breaks ties so rows with the same createdAt can't
                // repeat or vanish between pages.
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip,
                take: limit,
            }),
            prisma.product.count({ where }),
        ]);

        // Aggregate sold quantities and revenue for the current page in one query.
        const productIds = rows.map((product) => product.id);
        const productSalesRows = productIds.length
            ? await prisma.orderItem.groupBy({
                  by: ["productId"],
                  where: {
                      productId: { in: productIds },
                      order: {
                          is: {
                              status: { in: ["APPROVED", "COMPLETED"] },
                              returnedAt: null,
                          },
                      },
                  },
                  _sum: { lineTotal: true, quantity: true },
              })
            : [];

        const salesByProductId = new Map(
            productSalesRows.map((row) => [
                row.productId,
                {
                    revenue: row._sum.lineTotal?.toNumber() ?? 0,
                    sold: row._sum.quantity ?? 0,
                },
            ]),
        );
        const items = rows.map((product) => ({
            ...serializeAdminProduct(product),
            revenue: salesByProductId.get(product.id)?.revenue ?? 0,
            sold: salesByProductId.get(product.id)?.sold ?? 0,
        }));

        return json(
            { items, meta: buildMeta(page, limit, total) },
            { headers: NO_STORE },
        );
    } catch (e) {
        console.error("[GET /api/admin/products]", e);
        return json(
            { message: "Failed to load products" },
            { status: 500, headers: NO_STORE },
        );
    }
}

export async function POST(request: NextRequest) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body" },
            { status: 400, headers: NO_STORE },
        );
    }

    const parsed = adminProductMutationSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Invalid product data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const product = await createAdminProduct(parsed.data, admin.id);
        return json(product, {
            status: 201,
            headers: NO_STORE,
        });
    } catch (error) {
        console.error("[POST /api/admin/products]", error);
        return json(
            { message: "Failed to create product" },
            { status: 500, headers: NO_STORE },
        );
    }
}
