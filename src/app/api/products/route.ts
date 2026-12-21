import type { Prisma } from "@/generated/prisma/client";
import { parseProductSort } from "@/features/catalog/constants";
import {
    findStoreProducts,
    summarizeStoreProduct,
} from "@/features/catalog/server";
import { activeVariantWhere } from "@/server/infrastructure/prisma/variants";
import { buildMeta, parsePagination } from "@/shared/lib/pagination";
import { escapeLikePattern } from "@/shared/lib/search";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const log = logger.child({ route: "GET /api/products" });
    const sp = request.nextUrl.searchParams;

    const { page, limit, skip } = parsePagination(sp, {
        defaultLimit: 12,
        maxLimit: 48,
    });
    const search = (sp.get("q") ?? sp.get("search"))?.trim().slice(0, 100);
    const likeSearch = search ? escapeLikePattern(search) : "";
    const categoryIdentifier = sp.get("category")?.trim() || undefined;
    const featured = sp.get("featured") === "true";
    const sort = parseProductSort(sp.get("sort"));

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
        ...(sp.get("inStock") === "true"
            ? {
                  variants: {
                      some: { ...activeVariantWhere, stocks: { gt: 0 } },
                  },
              }
            : {}),

        ...(search
            ? {
                  OR: [
                      { name: { contains: likeSearch, mode: "insensitive" } },
                      {
                          variants: {
                              some: {
                                  ...activeVariantWhere,
                                  sku: {
                                      contains: likeSearch,
                                      mode: "insensitive",
                                  },
                              },
                          },
                      },
                      {
                          description: {
                              contains: likeSearch,
                              mode: "insensitive",
                          },
                      },
                  ],
              }
            : {}),
    };

    try {
        const [rows, total] = await findStoreProducts(
            where,
            skip,
            limit,
            sort,
        );

        const items = rows.map(summarizeStoreProduct);

        return json({
            items,
            meta: buildMeta(page, limit, total),
        });
    } catch (e) {
        log.error("Failed to load products", { error: e, page, limit });
        return json({ message: "Failed to load products" }, 500);
    }
}
