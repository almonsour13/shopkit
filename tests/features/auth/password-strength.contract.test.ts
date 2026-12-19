import { describe, expect, it } from "vitest";

import { evaluatePassword } from "@/features/auth/lib/password-strength";
import { changePasswordSchema, updateProfileSchema } from "@/features/auth/schema";

describe("password strength guidance", () => {
    it("is empty for no input and 'Too short' under 8 characters", () => {
        expect(evaluatePassword("")).toMatchObject({ score: 0, label: "" });
        expect(evaluatePassword("Ab1!")).toMatchObject({ score: 0, label: "Too short" });
    });

    it("rates longer passwords by how many extras they have", () => {
        expect(evaluatePassword("abcdefgh").label).toBe("Weak");
        expect(evaluatePassword("abcdefg1").label).toBe("Fair");
        expect(evaluatePassword("Abcdefg1").label).toBe("Good");
        expect(evaluatePassword("Abcdefg1!").label).toBe("Strong");
        // a long passphrase earns the length and symbol (space) credits
        expect(evaluatePassword("correct horse battery").label).toBe("Good");
    });

    it("reports each requirement", () => {
        expect(evaluatePassword("Abcdefg1!xyz").checks).toEqual({
            length: true,
            mixedCase: true,
            number: true,
            symbol: true,
            long: true,
        });
    });
});

describe("account schemas", () => {
    it("rejects a new password that matches the current one", () => {
        const result = changePasswordSchema.safeParse({
            currentPassword: "same-password-1",
            newPassword: "same-password-1",
            confirmPassword: "same-password-1",
        });

        expect(result.success).toBe(false);
        expect(result.error?.issues[0].path).toEqual(["newPassword"]);
    });

    it("still accepts a normal password change", () => {
        expect(
            changePasswordSchema.safeParse({
                currentPassword: "current-password",
                newPassword: "new-password-123",
                confirmPassword: "new-password-123",
            }).success,
        ).toBe(true);
    });

    it("trims the display name and rejects an empty or too long one", () => {
        expect(updateProfileSchema.parse({ name: "  Ana Cruz  " }).name).toBe("Ana Cruz");
        expect(updateProfileSchema.safeParse({ name: "   " }).success).toBe(false);
        expect(updateProfileSchema.safeParse({ name: "x".repeat(101) }).success).toBe(false);
    });
});
