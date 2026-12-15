import type { Prisma } from "@/generated/prisma/client";
import "server-only";

export const categorySummarySelect = {
    id: true,
    name: true,
    slug: true,
    imageUrl: true,
} satisfies Prisma.CategorySelect;

export const firstProductImage = {
    orderBy: { position: "asc" },
    take: 1,
} satisfies NonNullable<Prisma.ProductSelect["images"]>;

export const firstProductImageUrl = {
    select: { url: true },
    orderBy: { position: "asc" },
    take: 1,
} satisfies NonNullable<Prisma.ProductSelect["images"]>;
