import { z } from "zod";

export const orderStatusUpdateSchema = z.object({
    status: z.enum(["APPROVED", "REJECTED"]),
});

export const createOrderSchema = z.object({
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
});
