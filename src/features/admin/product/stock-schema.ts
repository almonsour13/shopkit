import { z } from "zod";

export const addStockSchema = z.object({
    quantity: z
        .string()
        .trim()
        .min(1, "Enter a quantity")
        .transform(Number)
        .pipe(
            z
                .number("Must be a number")
                .int("Must be a whole number")
                .min(1, "Must be at least 1")
                .max(100_000, "That's too many to add at once"),
        ),
    note: z
        .string()
        .trim()
        .min(1, "Enter a reason for this stock adjustment")
        .max(200, "Reason must be 200 characters or fewer"),
});

export type AddStockInput = z.input<typeof addStockSchema>;
export type AddStockValues = z.output<typeof addStockSchema>;
