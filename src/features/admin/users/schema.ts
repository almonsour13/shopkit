import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

export const usernameSchema = z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Use at least 3 characters")
    .max(64, "Use 64 characters or fewer")
    .regex(
        /^[a-z0-9._-]+$/,
        "Use lowercase letters, numbers, dots, dashes, or underscores",
    );

const nameSchema = z
    .string()
    .trim()
    .min(1, "Enter a name")
    .max(100, "Use 100 characters or fewer");

const roleIdSchema = z.string().trim().min(1, "Choose a role");

export const createUserSchema = z.object({
    name: nameSchema,
    username: usernameSchema,
    password: z
        .string()
        .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
        .max(256, "Use 256 characters or fewer"),
    roleId: roleIdSchema,
});

export type CreateUserInput = z.input<typeof createUserSchema>;

export const updateUserSchema = z.object({
    name: nameSchema,
    username: usernameSchema,
    roleId: roleIdSchema,
});

export type UpdateUserInput = z.input<typeof updateUserSchema>;

export const userStatusSchema = z.object({
    isActive: z.boolean(),
});

export type UserStatusInput = z.input<typeof userStatusSchema>;

export const resetUserPasswordSchema = z.object({
    newPassword: z
        .string()
        .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
        .max(256, "Use 256 characters or fewer"),
});

export type ResetUserPasswordInput = z.input<typeof resetUserPasswordSchema>;
