import { z } from "zod";

export const loginSchema = z.object({
    username: z.string().trim().min(1).max(64),
    password: z.string().min(1).max(256),
});

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z
            .string()
            .min(8, "New password must be at least 8 characters")
            .max(256),
        confirmPassword: z.string().min(1, "Confirm your new password"),
    })
    .superRefine(({ newPassword, confirmPassword }, context) => {
        if (newPassword !== confirmPassword) {
            context.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "Passwords do not match",
            });
        }
    });

export type ChangePasswordInput = z.input<typeof changePasswordSchema>;
