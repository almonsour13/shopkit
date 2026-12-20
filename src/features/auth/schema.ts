import { z } from "zod";

export const loginSchema = z.object({
    // usernames are stored lowercase, so sign-in accepts any casing
    username: z.string().trim().toLowerCase().min(1).max(64),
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
    .superRefine(({ currentPassword, newPassword, confirmPassword }, context) => {
        // New: reusing the current password is not a change.
        if (newPassword === currentPassword) {
            context.addIssue({
                code: "custom",
                path: ["newPassword"],
                message: "New password must be different from the current one",
            });
        }
        if (newPassword !== confirmPassword) {
            context.addIssue({
                code: "custom",
                path: ["confirmPassword"],
                message: "Passwords do not match",
            });
        }
    });

export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

// New: the display name is the only profile field an admin can edit. The
// username is fixed by the ADMIN_USERNAME setting.
export const updateProfileSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a display name")
        .max(100, "Use 100 characters or fewer"),
});

export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
