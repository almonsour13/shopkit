import { z } from "zod";

export const createWalkInOrderSchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                variantId: z.string().min(1).optional(),
                quantity: z.number().int().min(1).max(99),
            }),
        )
        .min(1)
        .max(50)
        .superRefine((items, context) => {
            const keys = new Set<string>();
            items.forEach((item, index) => {
                const key = `${item.id}:${item.variantId ?? ""}`;
                if (keys.has(key)) {
                    context.addIssue({
                        code: "custom",
                        path: [index, "id"],
                        message: "Each product variant may only appear once.",
                    });
                }
                keys.add(key);
            });
        }),
    customerName: z.string().trim().max(100).optional(),
    note: z.string().trim().max(500).optional(),
});

export type CreateWalkInOrderInput = z.infer<typeof createWalkInOrderSchema>;

const updateOrderItemSchema = z.object({
    orderItemId: z.string().min(1).optional(),
    productId: z.string().min(1).nullable(),
    variantId: z.string().min(1).nullable().optional(),
    quantity: z.number().int().min(1).max(99),
});

export const updateOrderSchema = z.object({
    items: z
        .array(updateOrderItemSchema)
        .min(1)
        .max(50)
        .superRefine((items, context) => {
            const orderItemIds = new Set<string>();
            const variantKeys = new Set<string>();

            items.forEach((item, index) => {
                if (item.orderItemId) {
                    if (orderItemIds.has(item.orderItemId)) {
                        context.addIssue({
                            code: "custom",
                            path: [index, "orderItemId"],
                            message: "Each order item may only appear once.",
                        });
                    }
                    orderItemIds.add(item.orderItemId);
                    return;
                }

                if (item.productId) {
                    const key = `${item.productId}:${item.variantId ?? ""}`;
                    if (variantKeys.has(key)) {
                        context.addIssue({
                            code: "custom",
                            path: [index, "productId"],
                            message: "Each product variant may only appear once.",
                        });
                    }
                    variantKeys.add(key);
                }
            });
        }),
    customerName: z.string().trim().max(100).optional(),
    customerContact: z.string().trim().max(200).optional(),
    note: z.string().trim().max(500).optional(),
    expectedUpdatedAt: z.string().min(1),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
