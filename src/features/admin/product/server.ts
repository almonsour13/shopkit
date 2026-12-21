import "server-only";

import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/infrastructure/prisma";
import {
    adminVariantSelect,
    serializeAdminVariant,
    summarizeVariants,
} from "@/server/infrastructure/prisma/variants";
import {
    buildVariantLabel,
    DEFAULT_VARIANT_LABEL,
    parseVariantOptions,
    variantCombinationKey,
    type VariantOptions,
} from "@/shared/lib/variants";
import { slugify, uniqueSlug } from "@/shared/lib/utils";
import { PRODUCT_STATUSES, type AdminProduct } from "@/shared/types";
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
    variants: {
        where: { deletedAt: null },
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: adminVariantSelect,
    },
} satisfies Prisma.ProductInclude;

export type AdminProductRecord = Prisma.ProductGetPayload<{
    include: typeof ADMIN_PRODUCT_INCLUDE;
}>;

export class AdminProductError extends Error {
    constructor(
        message: string,
        public readonly status: number = 400,
    ) {
        super(message);
        this.name = "AdminProductError";
    }
}

const optionName = z.string().trim().min(1).max(40);
const optionValue = z.string().trim().min(1).max(60);

export const adminProductVariantSchema = z.object({
    id: z.string().min(1).optional(),
    sku: z
        .string()
        .trim()
        .max(64, "SKU must be 64 characters or fewer")
        .optional()
        .default(""),
    options: z
        .record(optionName, optionValue)
        .nullable()
        .optional()
        .default(null),
    isActive: z.boolean().optional().default(true),
    price: z.number().finite().positive(),
    costPrice: z.number().finite().nonnegative(),
    stocks: z.number().int().nonnegative().optional().default(0),
    lowStockAt: z.number().int().nonnegative().optional().default(5),
});

/** Partial update for one variant; omitted fields keep their saved values. */
export const adminProductVariantPatchSchema = z
    .object({
        sku: z.string().trim().max(64, "SKU must be 64 characters or fewer"),
        options: z.record(optionName, optionValue).nullable(),
        isActive: z.boolean(),
        price: z.number().finite().positive(),
        costPrice: z.number().finite().nonnegative(),
        stocks: z.number().int().nonnegative(),
        lowStockAt: z.number().int().nonnegative(),
    })
    .partial();

export const adminProductMutationSchema = z.object({
    name: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5_000),
    featured: z.boolean(),
    status: z.enum(PRODUCT_STATUSES),
    categoryId: z.string().nullable(),
    images: z.array(z.string().min(1).max(2_048)).max(8),
    variants: z
        .array(adminProductVariantSchema)
        .min(1, "Add at least one variant")
        .max(50, "A product can have at most 50 variants"),
});

export type AdminProductMutationInput = z.infer<
    typeof adminProductMutationSchema
>;

export type AdminProductVariantInput = z.infer<
    typeof adminProductVariantSchema
>;

type PreparedVariant = {
    id?: string;
    sku: string;
    label: string;
    options: VariantOptions | null;
    combinationKey: string | null;
    isActive: boolean;
    price: number;
    costPrice: number;
    stocks: number;
    lowStockAt: number;
    position: number;
};

export function serializeAdminProduct(
    product: AdminProductRecord,
): AdminProduct {
    const summary = summarizeVariants(product.variants);
    const defaultVariant =
        product.variants.find(
            (variant) =>
                variant.label === DEFAULT_VARIANT_LABEL &&
                parseVariantOptions(variant.options) === null,
        ) ?? product.variants[0];

    return {
        id: product.id,
        slug: product.slug,
        name: product.name,
        description: product.description,
        sku: defaultVariant?.sku ?? "",
        price: summary.price,
        costPrice: summary.costPrice,
        stocks: summary.stocks,
        lowStockAt: summary.lowStockAt,
        variantCount: summary.variantCount,
        featured: product.featured,
        status: product.status,
        categoryId: product.categoryId,
        createdById: product.createdById,
        category: product.category,
        createdBy: product.createdBy,
        images: product.images.map((image) => ({
            ...image,
            variantId: image.variantId ?? null,
            createdAt: image.createdAt.toISOString(),
        })),
        variants: product.variants.map(serializeAdminVariant),
        createdAt: product.createdAt.toISOString(),
        updatedAt: product.updatedAt.toISOString(),
        deletedAt: product.deletedAt?.toISOString() ?? null,
    };
}

/** Cleans labels/combinations and rejects duplicate variant combinations. */
function prepareVariants(
    variants: AdminProductVariantInput[],
): PreparedVariant[] {
    const prepared = variants.map((variant, index) => {
        const options = parseVariantOptions(variant.options);
        return {
            id: variant.id,
            sku: variant.sku.trim(),
            label: buildVariantLabel(options),
            options,
            combinationKey: variantCombinationKey(options),
            isActive: variant.isActive,
            price: variant.price,
            costPrice: variant.costPrice,
            stocks: variant.stocks,
            lowStockAt: variant.lowStockAt,
            position: index,
        } satisfies PreparedVariant;
    });

    const hasDefault = prepared.some((v) => v.combinationKey === null);
    if (hasDefault && prepared.length > 1) {
        throw new AdminProductError(
            "Give every variant its own option combination, or keep a single default variant.",
        );
    }

    const seenCombinations = new Set<string>();
    const seenLabels = new Set<string>();
    for (const variant of prepared) {
        if (variant.combinationKey) {
            if (seenCombinations.has(variant.combinationKey)) {
                throw new AdminProductError(
                    `Duplicate variant combination: ${variant.label}`,
                    409,
                );
            }
            seenCombinations.add(variant.combinationKey);
        }
        if (variant.label !== DEFAULT_VARIANT_LABEL) {
            if (seenLabels.has(variant.label)) {
                throw new AdminProductError(
                    `Duplicate variant combination: ${variant.label}`,
                    409,
                );
            }
            seenLabels.add(variant.label);
        }
    }

    return prepared;
}

function generateVariantSku(position: number) {
    return `SKU-${randomUUID().slice(0, 8).toUpperCase()}-${String(
        position + 1,
    ).padStart(2, "0")}`;
}

async function assertCategoryExists(
    client: Prisma.TransactionClient | typeof prisma,
    categoryId: string | null,
) {
    if (!categoryId) return;

    const category = await client.category.findUnique({
        where: { id: categoryId },
        select: { id: true },
    });

    if (!category) {
        throw new AdminProductError("The selected category does not exist.");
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

async function assertSkusAvailable(
    client: Prisma.TransactionClient,
    variants: PreparedVariant[],
    ownVariantIds: string[],
) {
    const skus = variants.map((variant) => variant.sku).filter(Boolean);
    const duplicates = skus.filter((sku, index) => skus.indexOf(sku) !== index);
    if (duplicates.length > 0) {
        throw new AdminProductError(
            `SKU ${duplicates[0]} is used more than once.`,
            409,
        );
    }

    const clash = await client.productVariant.findFirst({
        where: {
            sku: { in: skus },
            ...(ownVariantIds.length > 0
                ? { NOT: { id: { in: ownVariantIds } } }
                : {}),
        },
        select: { sku: true },
    });
    if (clash) {
        throw new AdminProductError(
            `SKU ${clash.sku} is already used by another variant.`,
            409,
        );
    }
}

async function syncMinPrice(
    client: Prisma.TransactionClient,
    productId: string,
) {
    const lowest = await client.productVariant.findFirst({
        where: { productId, deletedAt: null, isActive: true },
        orderBy: { price: "asc" },
        select: { price: true },
    });
    await client.product.update({
        where: { id: productId },
        data: { minPrice: lowest?.price ?? null },
    });
}

async function recordStock(
    client: Prisma.TransactionClient,
    variantId: string,
    input: {
        type: "RESTOCK" | "ADJUSTMENT";
        delta: number;
        stockAfter: number;
        note: string;
        createdById: string;
    },
) {
    if (input.delta === 0) return;
    await client.stockMovement.create({
        data: { variantId, ...input },
    });
}

async function findAdminProductRecord(
    client: Prisma.TransactionClient | typeof prisma,
    key: string,
) {
    return client.product.findFirst({
        where: { OR: [{ id: key }, { slug: key }], deletedAt: null },
        include: ADMIN_PRODUCT_INCLUDE,
    });
}

export async function createAdminProduct(
    input: AdminProductMutationInput,
    createdById: string,
) {
    const variants = prepareVariants(input.variants);

    const product = await prisma.$transaction(async (transaction) => {
        await assertCategoryExists(transaction, input.categoryId);
        await assertSkusAvailable(transaction, variants, []);

        const slug = await createUniqueSlug(input.name);
        const created = await transaction.product.create({
            data: {
                name: input.name,
                description: input.description || null,
                featured: input.featured,
                status: input.status,
                categoryId: input.categoryId,
                createdById,
                slug,
                images: {
                    create: input.images.map((url, position) => ({
                        url,
                        alt: input.name,
                        position,
                    })),
                },
            },
            select: { id: true },
        });

        for (const variant of variants) {
            const sku = variant.sku || generateVariantSku(variant.position);
            const saved = await transaction.productVariant.create({
                data: {
                    productId: created.id,
                    sku,
                    label: variant.label,
                    options: variant.options ?? undefined,
                    combinationKey: variant.combinationKey,
                    isActive: variant.isActive,
                    price: variant.price.toFixed(2),
                    costPrice: variant.costPrice.toFixed(2),
                    stocks: variant.stocks,
                    lowStockAt: variant.lowStockAt,
                    position: variant.position,
                },
                select: { id: true },
            });

            await recordStock(transaction, saved.id, {
                type: "RESTOCK",
                delta: variant.stocks,
                stockAfter: variant.stocks,
                note: "Opening stock",
                createdById,
            });
        }

        await syncMinPrice(transaction, created.id);
        return findAdminProductRecord(transaction, created.id);
    });

    if (!product) throw new AdminProductError("Failed to load the new product", 500);
    return serializeAdminProduct(product);
}

export async function findAdminProductByKey(key: string) {
    const product = await findAdminProductRecord(prisma, key);
    return product ? serializeAdminProduct(product) : null;
}

/** Rebuilds a full mutation input so variant-only routes reuse the same rules. */
export function adminProductToMutationInput(
    product: AdminProduct,
): AdminProductMutationInput {
    return {
        name: product.name,
        description: product.description ?? "",
        featured: product.featured,
        status: product.status,
        categoryId: product.categoryId,
        images: product.images.map((image) => image.url),
        variants: product.variants.map((variant) => ({
            id: variant.id,
            sku: variant.sku,
            options: variant.options,
            isActive: variant.isActive,
            price: variant.price,
            costPrice: variant.costPrice,
            stocks: variant.stocks,
            lowStockAt: variant.lowStockAt,
        })),
    };
}

export async function updateAdminProduct(
    key: string,
    input: AdminProductMutationInput,
    updatedById?: string,
) {
    const variants = prepareVariants(input.variants);

    const product = await prisma.$transaction(async (transaction) => {
        await assertCategoryExists(transaction, input.categoryId);

        const existing = await transaction.product.findFirst({
            where: { OR: [{ id: key }, { slug: key }], deletedAt: null },
            select: {
                id: true,
                variants: {
                    where: { deletedAt: null },
                    select: { id: true, sku: true, stocks: true },
                },
            },
        });
        if (!existing) return null;

        const existingById = new Map(
            existing.variants.map((variant) => [variant.id, variant]),
        );
        for (const variant of variants) {
            if (variant.id && !existingById.has(variant.id)) {
                throw new AdminProductError(
                    "A variant on this form no longer exists. Refresh and try again.",
                    409,
                );
            }
        }

        const keptIds = variants
            .map((variant) => variant.id)
            .filter((id): id is string => Boolean(id));
        const generatedSkus = variants.map(
            (variant) => variant.sku || generateVariantSku(variant.position),
        );
        await assertSkusAvailable(
            transaction,
            variants.map((variant, index) => ({
                ...variant,
                sku: generatedSkus[index]!,
            })),
            keptIds,
        );

        await transaction.product.update({
            where: { id: existing.id },
            data: {
                name: input.name,
                description: input.description || null,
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
        });

        const keptVariantIds = new Set(keptIds);
        for (const [id, variant] of existingById) {
            if (keptVariantIds.has(id)) continue;
            // Soft delete: keep history readable, free the SKU and combination.
            await transaction.productVariant.update({
                where: { id },
                data: {
                    deletedAt: new Date(),
                    isActive: false,
                    combinationKey: null,
                    sku: `${variant.sku.slice(0, 40)}-del-${randomUUID().slice(0, 6)}`,
                },
            });
        }

        for (const [index, variant] of variants.entries()) {
            const sku = generatedSkus[index]!;
            if (!variant.id) {
                const saved = await transaction.productVariant.create({
                    data: {
                        productId: existing.id,
                        sku,
                        label: variant.label,
                        options: variant.options ?? undefined,
                        combinationKey: variant.combinationKey,
                        isActive: variant.isActive,
                        price: variant.price.toFixed(2),
                        costPrice: variant.costPrice.toFixed(2),
                        stocks: variant.stocks,
                        lowStockAt: variant.lowStockAt,
                        position: variant.position,
                    },
                    select: { id: true },
                });
                await recordStock(transaction, saved.id, {
                    type: "RESTOCK",
                    delta: variant.stocks,
                    stockAfter: variant.stocks,
                    note: "Opening stock",
                    createdById: updatedById ?? "",
                });
                continue;
            }

            const previous = existingById.get(variant.id)!;
            await transaction.productVariant.update({
                where: { id: variant.id },
                data: {
                    sku,
                    label: variant.label,
                    options: variant.options ?? undefined,
                    combinationKey: variant.combinationKey,
                    isActive: variant.isActive,
                    price: variant.price.toFixed(2),
                    costPrice: variant.costPrice.toFixed(2),
                    stocks: variant.stocks,
                    lowStockAt: variant.lowStockAt,
                    position: variant.position,
                },
            });

            const delta = variant.stocks - previous.stocks;
            if (delta !== 0 && updatedById) {
                await recordStock(transaction, variant.id, {
                    type: "ADJUSTMENT",
                    delta,
                    stockAfter: variant.stocks,
                    note: "Stock updated in product form",
                    createdById: updatedById,
                });
            }
        }

        await syncMinPrice(transaction, existing.id);
        return findAdminProductRecord(transaction, existing.id);
    });

    return product ? serializeAdminProduct(product) : null;
}
