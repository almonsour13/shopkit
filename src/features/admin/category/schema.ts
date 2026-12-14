import { slugify } from "@/shared/lib/utils";
import { z } from "zod";

export const categoryFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Name is required")
        .max(100, "Max 100 characters")
        .refine((v) => slugify(v) !== "", "Use at least one letter or number"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
