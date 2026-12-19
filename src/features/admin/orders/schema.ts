import { z } from "zod";

export const createWalkInOrderSchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                quantity: z.number().int().min(1).max(99),
            }),
        )
        .min(1)
        .max(50)
        .superRefine((items, context) => {
            const ids = new Set<string>();
            items.forEach((item, index) => {
                if (ids.has(item.id)) {
                    context.addIssue({
                        code: "custom",
                        path: [index, "id"],
                        message: "Each product may only appear once.",
                    });
                }
                ids.add(item.id);
            });
        }),
    customerName: z.string().trim().max(100).optional(),
    note: z.string().trim().max(500).optional(),
});

export type CreateWalkInOrderInput = z.infer<typeof createWalkInOrderSchema>;

const updateOrderItemSchema = z.object({
    orderItemId: z.string().min(1).optional(),
    productId: z.string().min(1).nullable(),
    quantity: z.number().int().min(1).max(99),
});

export const updateOrderSchema = z.object({
    items: z
        .array(updateOrderItemSchema)
        .min(1)
        .max(50)
        .superRefine((items, context) => {
            const orderItemIds = new Set<string>();
            const productIds = new Set<string>();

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
                }

                if (item.productId) {
                    if (productIds.has(item.productId)) {
                        context.addIssue({
                            code: "custom",
                            path: [index, "productId"],
                            message: "Each product may only appear once.",
                        });
                    }
                    productIds.add(item.productId);
                }
            });
        }),
    customerName: z.string().trim().max(100).optional(),
    customerContact: z.string().trim().max(200).optional(),
    note: z.string().trim().max(500).optional(),
    expectedUpdatedAt: z.string().min(1),
});

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
