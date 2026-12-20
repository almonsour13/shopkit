"use client";

import {
    resetUserPasswordSchema,
    type ResetUserPasswordInput,
} from "@/features/admin/users/schema";
import { useResetUserPassword } from "@/features/admin/users/hooks/use-user-mutations";
import type { AdminUser } from "@/features/admin/users/types";
import { PasswordInput } from "@/features/auth";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/shared/components/ui/field";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

type ResetUserPasswordDialogProps = {
    user: AdminUser | null;
    onOpenChange: (open: boolean) => void;
};

export default function ResetUserPasswordDialog({
    user,
    onOpenChange,
}: ResetUserPasswordDialogProps) {
    const resetPassword = useResetUserPassword();
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ResetUserPasswordInput>({
        resolver: zodResolver(resetUserPasswordSchema),
        defaultValues: { newPassword: "" },
    });
    const busy = isSubmitting || resetPassword.isPending;

    useEffect(() => {
        if (user) reset({ newPassword: "" });
    }, [user, reset]);

    const onSubmit: SubmitHandler<ResetUserPasswordInput> = async (values) => {
        if (!user) return;
        try {
            await resetPassword.mutateAsync({
                id: user.id,
                data: { newPassword: values.newPassword },
            });
            toast.success(`Password reset for ${user.name}.`);
            onOpenChange(false);
        } catch (cause) {
            setError("root", { message: errorMessage(cause) });
        }
    };

    return (
        <Dialog
            open={Boolean(user)}
            onOpenChange={(open) => !busy && onOpenChange(open)}
        >
            <DialogContent className="sm:max-w-md">
                <form
                    className="flex flex-col gap-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <DialogHeader>
                        <DialogTitle>Reset password</DialogTitle>
                        <DialogDescription>
                            Set a new password for {user?.name ?? "this admin"}.
                            They will be signed out of every device and must use
                            the new password next time.
                        </DialogDescription>
                    </DialogHeader>

                    <Field>
                        <FieldLabel htmlFor="reset-password-new">
                            New password
                        </FieldLabel>
                        <PasswordInput
                            id="reset-password-new"
                            autoComplete="new-password"
                            autoFocus
                            maxLength={256}
                            aria-invalid={Boolean(errors.newPassword)}
                            {...register("newPassword")}
                        />
                        <FieldDescription>
                            At least 8 characters. Share it with them
                            privately.
                        </FieldDescription>
                        <FieldError>{errors.newPassword?.message}</FieldError>
                    </Field>

                    {errors.root && <FieldError>{errors.root.message}</FieldError>}

                    <DialogFooter>
                        <Button
                            type="button"
                            size="xl"
                            variant="outline"
                            disabled={busy}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" size="xl" disabled={busy}>
                            {busy ? "Resetting..." : "Reset password"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
