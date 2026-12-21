import {
    buildVariantLabel,
    variantCombinationKey,
    type VariantOptions,
} from "@/shared/lib/variants";
import {
    PRODUCT_STATUSES,
    type AdminProduct,
    type AdminProductVariant,
} from "@/shared/types/product";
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

const optionPairSchema = z.object({
    name: z.string().trim().max(40, "Option name is too long"),
    value: z.string().trim().max(60, "Option value is too long"),
});

export const variantFormSchema = z
    .object({
        id: z.string().optional(),
        sku: z.string().trim().max(64, "SKU is too long"),
        options: z.array(optionPairSchema).max(10, "Max 10 options"),
        isActive: z.boolean(),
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
    })
    .superRefine((variant, context) => {
        const seenNames = new Set<string>();
        variant.options.forEach((option, index) => {
            const name = option.name.trim();
            const value = option.value.trim();
            if (!name && !value) return;
            if (!name || !value) {
                context.addIssue({
                    code: "custom",
                    path: ["options", index, "value"],
                    message: "Add both an option name and its value.",
                });
                return;
            }
            const key = name.toLowerCase();
            if (seenNames.has(key)) {
                context.addIssue({
                    code: "custom",
                    path: ["options", index, "name"],
                    message: "Each option name may only appear once.",
                });
            }
            seenNames.add(key);
        });
    });

export const productFormSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(1, "Name is required")
            .max(200, "Name is too long"),
        description: z.string().trim().max(5000, "Description is too long"),
        featured: z.boolean(),
        status: z.enum(PRODUCT_STATUSES),
        categoryId: z.string().nullable(),
        // saved image URLs that should remain; new files are uploaded separately
        images: z.array(z.string()).max(8, "Max 8 images"),
        variants: z
            .array(variantFormSchema)
            .min(1, "Add at least one variant")
            .max(50, "A product can have at most 50 variants"),
    })
    .superRefine((product, context) => {
        const keys = new Set<string>();
        const labels = new Set<string>();
        const hasDefault = product.variants.some(
            (variant) => variantOptionsFromPairs(variant.options) === null,
        );

        if (hasDefault && product.variants.length > 1) {
            context.addIssue({
                code: "custom",
                path: ["variants"],
                message:
                    "Give every variant its own option combination, or keep a single default variant.",
            });
        }

        product.variants.forEach((variant, index) => {
            const options = variantOptionsFromPairs(variant.options);
            const key = variantCombinationKey(options);
            if (!key) return;
            if (keys.has(key)) {
                context.addIssue({
                    code: "custom",
                    path: ["variants", index, "options"],
                    message: "This option combination is already used.",
                });
            }
            keys.add(key);

            const label = buildVariantLabel(options);
            if (labels.has(label)) {
                context.addIssue({
                    code: "custom",
                    path: ["variants", index, "options"],
                    message: `Another variant already uses "${label}".`,
                });
            }
            labels.add(label);
        });
    });

export type ProductVariantFormInput = z.input<typeof variantFormSchema>;
export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductVariantFormValues = z.output<typeof variantFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export type AdminProductMutationPayload = {
    name: string;
    description: string;
    featured: boolean;
    status: ProductFormValues["status"];
    categoryId: string | null;
    images: string[];
    variants: Array<{
        id?: string;
        sku: string;
        options: VariantOptions | null;
        isActive: boolean;
        price: number;
        costPrice: number;
        stocks: number;
        lowStockAt: number;
    }>;
};

/** Turns the option rows into a clean `{ Name: Value }` map, or null. */
export function variantOptionsFromPairs(
    pairs: Array<{ name: string; value: string }> | undefined,
): VariantOptions | null {
    const entries = (pairs ?? [])
        .map(
            (pair) =>
                [pair.name.trim(), pair.value.trim()] as [string, string],
        )
        .filter(([name, value]) => name.length > 0 && value.length > 0);
    if (entries.length === 0) return null;
    return Object.fromEntries(entries);
}

export function emptyVariantFormValue(
    overrides: Partial<ProductVariantFormInput> = {},
): ProductVariantFormInput {
    return {
        sku: "",
        options: [],
        isActive: true,
        price: "",
        costPrice: "",
        stocks: "0",
        lowStockAt: "5",
        ...overrides,
    };
}

function toVariantFormValue(
    variant: AdminProductVariant,
): ProductVariantFormInput {
    return {
        id: variant.id,
        sku: variant.sku,
        options: Object.entries(variant.options ?? {}).map(([name, value]) => ({
            name,
            value,
        })),
        isActive: variant.isActive,
        price: String(variant.price),
        costPrice: String(variant.costPrice),
        stocks: String(variant.stocks),
        lowStockAt: String(variant.lowStockAt),
    };
}

export function toFormValues(product: AdminProduct): ProductFormInput {
    const savedVariants = (product.variants ?? [])
        .filter((variant) => !variant.deletedAt)
        .sort((a, b) => a.position - b.position);

    return {
        name: product.name,
        description: product.description ?? "",
        featured: product.featured,
        status: product.status,
        categoryId: product.categoryId,
        images: product.images.map((image) => image.url),
        variants:
            savedVariants.length > 0
                ? savedVariants.map(toVariantFormValue)
                : [
                      emptyVariantFormValue({
                          sku: product.sku,
                          price: String(product.price),
                          costPrice: String(product.costPrice),
                          stocks: String(product.stocks),
                          lowStockAt: String(product.lowStockAt),
                      }),
                  ],
    };
}

/** Form values -> the JSON body the admin product APIs accept. */
export function toAdminProductPayload(
    values: ProductFormValues,
): AdminProductMutationPayload {
    return {
        name: values.name,
        description: values.description,
        featured: values.featured,
        status: values.status,
        categoryId: values.categoryId,
        images: values.images,
        variants: values.variants.map((variant) => ({
            ...(variant.id ? { id: variant.id } : {}),
            sku: variant.sku,
            options: variantOptionsFromPairs(variant.options),
            isActive: variant.isActive,
            price: variant.price,
            costPrice: variant.costPrice,
            stocks: variant.stocks,
            lowStockAt: variant.lowStockAt,
        })),
    };
}

/** Label shown while editing, e.g. "Medium · Black". */
export function formVariantLabel(
    options: Array<{ name: string; value: string }> | undefined,
) {
    return buildVariantLabel(variantOptionsFromPairs(options));
}
