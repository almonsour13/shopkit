import type { Prisma } from "@/generated/prisma/client";
import type { PublicProduct } from "@/features/catalog/types/product";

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

type PublicProductRow = Prisma.ProductGetPayload<{
    select: typeof publicProductSelect;
}>;

export function toPublicProduct(product: PublicProductRow): PublicProduct {
    return { ...product, price: Number(product.price) };
}
