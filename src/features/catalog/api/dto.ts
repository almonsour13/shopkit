import type { Prisma } from "@/generated/prisma/client";

export const publicProductSelect = {
    id: true,
    slug: true,
    name: true,
    description: true,
    price: true,
    stocks: true,
    images: true,
    category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export const adminProductInclude = {
    category: { select: { id: true, name: true } },
} satisfies Prisma.ProductInclude;

type PublicRow = Prisma.ProductGetPayload<{
    select: typeof publicProductSelect;
}>;
type AdminRow = Prisma.ProductGetPayload<{
    include: typeof adminProductInclude;
}>;

export function toPublicProduct(p: PublicRow) {
    return { ...p, price: Number(p.price) };
}

export function toAdminProduct(p: AdminRow) {
    return {
        ...p,
        price: Number(p.price),
        costPrice: Number(p.costPrice),
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        deletedAt: p.deletedAt?.toISOString() ?? null,
    };
}

export type PublicProduct = ReturnType<typeof toPublicProduct>;
export type AdminProduct = ReturnType<typeof toAdminProduct>;
