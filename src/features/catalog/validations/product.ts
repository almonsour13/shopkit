import { z } from "zod";

export const productStatuses = ["ACTIVE", "DRAFT", "ARCHIVED"] as const;

const emptyToNull = (v: string | null | undefined) =>
    v && v.length > 0 ? v : null;

export const productSchema = z.object({
    sku: z.string().trim().min(1, "SKU is required").max(64),
    name: z.string().trim().min(1, "Name is required").max(160),
    description: z.string().trim().max(5000).nullish().transform(emptyToNull),
    price: z.coerce
        .number()
        .positive("Price must be greater than 0")
        .max(9_999_999_999),
    costPrice: z.coerce
        .number()
        .min(0, "Cannot be negative")
        .max(9_999_999_999),
    stocks: z.coerce
        .number()
        .int("Must be a whole number")
        .min(0, "Cannot be negative"),
    status: z.enum(productStatuses),
    categoryId: z.string().nullish().transform(emptyToNull),
    images: z.array(z.url("Invalid image URL")).max(8, "Max 8 images"),
});

export type ProductData = z.output<typeof productSchema>;
