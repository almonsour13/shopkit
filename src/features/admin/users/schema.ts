import { z } from "zod";

export const createAdminUserSchema = z.object({
    name: z.string().trim().min(1).max(120),
    username: z.string().trim().min(3).max(64).regex(/^[a-zA-Z0-9_.-]+$/),
    password: z.string().min(8).max(256),
});

export const updateAdminUserSchema = z.object({
    name: z.string().trim().min(1).max(120).optional(),
    username: z
        .string()
        .trim()
        .min(3)
        .max(64)
        .regex(/^[a-zA-Z0-9_.-]+$/)
        .optional(),
    password: z.string().min(8).max(256).optional(),
});
