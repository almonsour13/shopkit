import { z } from "zod";

export const createOrderSchema = z.object({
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
});
