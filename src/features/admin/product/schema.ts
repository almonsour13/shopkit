import { PRODUCT_STATUSES, type AdminProduct } from "@/shared/types/product";
import { z } from "zod";

export { PRODUCT_STATUSES };

const amount = z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount, e.g. 120.50");

const wholeNumber = z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number, 0 or more");

// empty input falls back to a default instead of an error
const withDefault = (fallback: string) => (v: string) =>
    v.trim() === "" ? fallback : v;

export const productFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .max(200, "Name is too long"),
    description: z.string().trim().max(5000, "Description is too long"),
    price: z
        .string()
        .trim()
        .min(1, "Price is required")
        .pipe(amount)
        .transform(Number)
        .refine((n) => n > 0, "Price must be greater than 0"),
    costPrice: z
        .string()
        .transform(withDefault("0"))
        .pipe(amount)
        .transform(Number),
    stocks: z
        .string()
        .transform(withDefault("0"))
        .pipe(wholeNumber)
        .transform(Number),
    lowStockAt: z
        .string()
        .transform(withDefault("5"))
        .pipe(wholeNumber)
        .transform(Number),
    featured: z.boolean(),
    status: z.enum(PRODUCT_STATUSES),
    categoryId: z.string().nullable(),
    // saved image URLs that should remain; new files are uploaded separately
    images: z.array(z.string()).max(8, "Max 8 images"),
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export function toFormValues(product: AdminProduct): ProductFormInput {
    return {
        name: product.name,
        description: product.description ?? "",
        price: String(product.price),
        costPrice: String(product.costPrice),
        stocks: String(product.stocks),
        lowStockAt: String(product.lowStockAt),
        featured: product.featured,
        status: product.status,
        categoryId: product.categoryId,
        images: product.images.map((image) => image.url),
    };
}
