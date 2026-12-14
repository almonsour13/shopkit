import { z } from "zod";

export const addStockSchema = z.object({
    quantity: z
        .string()
        .trim()
        .min(1, "Enter a quantity")
        .transform(Number)
        .pipe(
            z
                .number("Must be a number") // also catches NaN from "abc"
                .int("Must be a whole number")
                .min(1, "Must be at least 1")
                .max(100_000, "That's too many to add at once"),
        ),
});

export type AddStockInput = z.input<typeof addStockSchema>; // { quantity: string }
export type AddStockValues = z.output<typeof addStockSchema>; // { quantity: number }
