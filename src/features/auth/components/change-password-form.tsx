"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import PasswordInput from "@/features/auth/components/password-input";
import PasswordStrengthMeter from "@/features/auth/components/password-strength-meter";
import { useChangePassword } from "@/features/auth/hooks/use-change-password";
import {
    changePasswordSchema,
    type ChangePasswordInput,
} from "@/features/auth/schema";
import { FormAlert } from "@/shared/components/form-alert";
import { Button } from "@/shared/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { errorMessage } from "@/shared/lib/api";

export default function ChangePasswordForm() {
    const changePassword = useChangePassword();
    const {
        register,
        handleSubmit,
        reset,
        setError,
        control,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordInput>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    // useWatch (not watch) so the strength meter updates without opting the form out of memoization
    const newPassword = useWatch({ control, name: "newPassword" });

    const onSubmit: SubmitHandler<ChangePasswordInput> = async (values) => {
        try {
            await changePassword.mutateAsync({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword,
            });
            reset();
            toast.success("Password changed.");
        } catch (error) {
            setError("root", { message: errorMessage(error) });
        }
    };

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
        >
            {errors.root && (
                <FormAlert
                    as="p"
                    className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                    {errors.root.message}
                </FormAlert>
            )}

            <Field>
                <FieldLabel htmlFor="currentPassword">
                    Current password
                </FieldLabel>
                <PasswordInput
                    id="currentPassword"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.currentPassword)}
                    {...register("currentPassword")}
                />
                <FieldError>{errors.currentPassword?.message}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <PasswordInput
                    id="newPassword"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.newPassword)}
                    {...register("newPassword")}
                />
                <PasswordStrengthMeter password={newPassword} />
                <FieldError>{errors.newPassword?.message}</FieldError>
            </Field>

            <Field>
                <FieldLabel htmlFor="confirmPassword">
                    Confirm new password
                </FieldLabel>
                <PasswordInput
                    id="confirmPassword"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    {...register("confirmPassword")}
                />
                <FieldError>{errors.confirmPassword?.message}</FieldError>
            </Field>

            <Button
                type="submit"
                size="xl"
                disabled={isSubmitting}
                className="self-start"
            >
                {isSubmitting ? "Changing password..." : "Change password"}
            </Button>
        </form>
    );
}
