import { ProductStatus } from "@/generated/prisma/client";
import { z } from "zod";

export const productInputSchema = z.object({
    sku: z.string().trim().min(1).max(64),
    slug: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().trim().min(1).max(160),
    description: z.string().trim().max(5000).nullable(),
    price: z.coerce.number().finite().positive(),
    costPrice: z.coerce.number().finite().min(0),
    stocks: z.coerce.number().int().min(0),
    images: z.array(z.string().url()).max(10),
    featured: z.boolean(),
    lowStockAt: z.coerce.number().int().min(0),
    status: z.nativeEnum(ProductStatus),
    categoryId: z.string().nullable(),
});
