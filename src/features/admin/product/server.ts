import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import { slugify, uniqueSlug } from "@/shared/lib/utils";
import { PRODUCT_STATUSES, type AdminProduct } from "@/shared/types";
import { randomUUID } from "node:crypto";
import { z } from "zod";

const ADMIN_PRODUCT_INCLUDE = {
    category: {
        select: {
            id: true,
            name: true,
            slug: true,
            imageUrl: true,
        },
    },
    images: { orderBy: { position: "asc" } },
    createdBy: { select: { id: true, name: true } },
} satisfies Prisma.ProductInclude;

type AdminProductRecord = Prisma.ProductGetPayload<{
    include: typeof ADMIN_PRODUCT_INCLUDE;
}>;

export const adminProductMutationSchema = z.object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5_000),
    price: z.number().finite().positive(),
    costPrice: z.number().finite().nonnegative(),
    stocks: z.number().int().nonnegative(),
    lowStockAt: z.number().int().nonnegative(),
    featured: z.boolean(),
    status: z.enum(PRODUCT_STATUSES),
    categoryId: z.string().nullable(),
    images: z.array(z.string().min(1).max(2_048)).max(8),
});

export type AdminProductMutationInput = z.infer<
    typeof adminProductMutationSchema
>;

export function serializeAdminProduct(
    product: AdminProductRecord,
): AdminProduct {
    return {
        ...product,
        price: product.price.toNumber(),
        costPrice: product.costPrice.toNumber(),
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
        deletedAt: product.deletedAt?.toISOString() ?? null,
        images: product.images.map((image) => ({
            ...image,
            createdAt: image.createdAt.toISOString(),
        })),
    };
}

async function assertCategoryExists(categoryId: string | null) {
    if (!categoryId) return;

    const category = await prisma.category.findUnique({
        where: { id: categoryId },
        select: { id: true },
    });

    if (!category) {
        throw new Error("The selected category does not exist.");
    }
}

async function createUniqueSlug(name: string) {
    return uniqueSlug(slugify(name), async (slug) => {
        const product = await prisma.product.findUnique({
            where: { slug },
            select: { id: true },
        });
        return Boolean(product);
    });
}

function createUniqueSku() {
    return `SKU-${randomUUID().slice(0, 8).toUpperCase()}`;
}

export async function createAdminProduct(
    input: AdminProductMutationInput,
    createdById: string,
) {
    await assertCategoryExists(input.categoryId);

    const product = await prisma.product.create({
        data: {
            name: input.name,
            description: input.description || null,
            price: input.price.toFixed(2),
            costPrice: input.costPrice.toFixed(2),
            stocks: input.stocks,
            lowStockAt: input.lowStockAt,
            featured: input.featured,
            status: input.status,
            categoryId: input.categoryId,
            createdById,
            slug: await createUniqueSlug(input.name),
            sku: createUniqueSku(),
            images: {
                create: input.images.map((url, position) => ({
                    url,
                    alt: input.name,
                    position,
                })),
            },
        },
        include: ADMIN_PRODUCT_INCLUDE,
    });

    return serializeAdminProduct(product);
}

export async function findAdminProductByKey(key: string) {
    const product = await prisma.product.findFirst({
        where: {
            OR: [{ id: key }, { slug: key }],
            deletedAt: null,
        },
        include: ADMIN_PRODUCT_INCLUDE,
    });

    return product ? serializeAdminProduct(product) : null;
}

export async function updateAdminProduct(
    key: string,
    input: AdminProductMutationInput,
) {
    await assertCategoryExists(input.categoryId);

    const existingProduct = await prisma.product.findFirst({
        where: {
            OR: [{ id: key }, { slug: key }],
            deletedAt: null,
        },
        select: { id: true },
    });

    if (!existingProduct) return null;

    const product = await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
            name: input.name,
            description: input.description || null,
            price: input.price.toFixed(2),
            costPrice: input.costPrice.toFixed(2),
            stocks: input.stocks,
            lowStockAt: input.lowStockAt,
            featured: input.featured,
            status: input.status,
            categoryId: input.categoryId,
            images: {
                deleteMany: {},
                create: input.images.map((url, position) => ({
                    url,
                    alt: input.name,
                    position,
                })),
            },
        },
        include: ADMIN_PRODUCT_INCLUDE,
    });

    return serializeAdminProduct(product);
}
