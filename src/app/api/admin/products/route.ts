import {
    AdminProductError,
    adminProductMutationSchema,
    createAdminProduct,
    serializeAdminProduct,
} from "@/features/admin/product/server";
import { adminVariantSelect } from "@/server/infrastructure/prisma/variants";
import { UNCATEGORIZED_FILTER } from "@/features/admin/product/constants";
import { recordAudit } from "@/features/admin/audit-log/server";
import { requirePermission } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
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
    const log = logger.child({ route: "GET /api/admin/products" });
    const access = await requirePermission("products.view");
    if (!access.ok) return access.response;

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

        ...(categoryIdentifier === UNCATEGORIZED_FILTER
            ? { categoryId: null }
            : categoryIdentifier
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
                      {
                          variants: {
                              some: {
                                  sku: {
                                      contains: search,
                                      mode: "insensitive",
                                  },
                              },
                          },
                      },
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
                    variants: {
                        where: { deletedAt: null },
                        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
                        select: adminVariantSelect,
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

        // Use the saved unit-cost snapshot so historical profit isn't affected by later price edits.
        const productIds = rows.map((product) => product.id);
        const productSalesRows = productIds.length
            ? await prisma.$queryRaw<
                  Array<{ productId: string; revenue: number; sold: number; profit: number }>
              >(Prisma.sql`
                  SELECT
                      oi."productId",
                      COALESCE(SUM(oi."lineTotal"), 0)::float8 AS revenue,
                      COALESCE(SUM(oi."quantity"), 0)::int AS sold,
                      COALESCE(SUM(oi."lineTotal" - oi."unitCost" * oi."quantity"), 0)::float8 AS profit
                  FROM "OrderItem" oi
                  JOIN "Order" o ON o.id = oi."orderId"
                  WHERE oi."productId" IN (${Prisma.join(productIds)})
                    AND o."status" IN ('APPROVED', 'COMPLETED')
                    AND o."returnedAt" IS NULL
                  GROUP BY oi."productId"
              `)
            : [];

        const salesByProductId = new Map(
            productSalesRows.map((row) => [row.productId, row]),
        );
        const items = rows.map((product) => {
            const sales = salesByProductId.get(product.id);
            return {
                ...serializeAdminProduct(product),
                revenue: sales?.revenue ?? 0,
                sold: sales?.sold ?? 0,
                profit: sales?.profit ?? 0,
            };
        });

        return json(
            { items, meta: buildMeta(page, limit, total) },
            { headers: NO_STORE },
        );
    } catch (e) {
        log.error("Failed to load products", { error: e, page, limit });
        return json(
            { message: "Failed to load products" },
            { status: 500, headers: NO_STORE },
        );
    }
}

export async function POST(request: NextRequest) {
    const log = logger.child({ route: "POST /api/admin/products" });
    const access = await requirePermission("products.manage");
    if (!access.ok) return access.response;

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
        const product = await createAdminProduct(parsed.data, access.admin.id);

        await recordAudit(prisma, access.admin, {
            action: "product.created",
            entityType: "Product",
            entityId: product.id,
            summary: `Created product ${product.name} (${product.sku})`,
            metadata: { status: product.status, price: product.price },
        });

        log.info("Product created", { productId: product.id, sku: product.sku });
        return json(product, {
            status: 201,
            headers: NO_STORE,
        });
    } catch (error) {
        if (error instanceof AdminProductError) {
            return json(
                { message: error.message },
                { status: error.status, headers: NO_STORE },
            );
        }
        log.error("Failed to create product", { error });
        return json(
            { message: "Failed to create product" },
            { status: 500, headers: NO_STORE },
        );
    }
}
