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
