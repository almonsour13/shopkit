import { z } from "zod";

export const categoryInputSchema = z.object({
    name: z.string().trim().min(1).max(100),
    slug: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    imageUrl: z.string().url().nullable(),
});
