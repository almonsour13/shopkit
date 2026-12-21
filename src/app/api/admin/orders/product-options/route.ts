import { findOrderProductOptions } from "@/features/admin/orders/server";
import { requirePermission } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const log = logger.child({ route: "GET /api/admin/orders/product-options" });
    const access = await requirePermission("orders.view");
    if (!access.ok) return access.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, {
        defaultLimit: 12,
        maxLimit: 48,
    });
    const search = sp.get("search")?.trim().slice(0, 100);
    const categoryIdentifier = sp.get("category")?.trim() || undefined;

    const where: Prisma.ProductVariantWhereInput = {
        deletedAt: null,
        isActive: true,
        stocks: { gt: 0 },
        product: {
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
            ...(search
                ? {
                      OR: [
                          { name: { contains: search, mode: "insensitive" } },
                          {
                              description: {
                                  contains: search,
                                  mode: "insensitive",
                              },
                          },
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
                      ],
                  }
                : {}),
        },
    };

    try {
        const { items, total } = await findOrderProductOptions(
            where,
            skip,
            limit,
        );
        return json({ items, meta: buildMeta(page, limit, total) });
    } catch (error) {
        log.error("Failed to load order product options", { error, page, limit });
        return json({ message: "Failed to load products" }, 500);
    }
}
