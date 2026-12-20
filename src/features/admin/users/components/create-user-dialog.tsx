"use client";

import {
    createUserSchema,
    type CreateUserInput,
} from "@/features/admin/users/schema";
import { useCreateUser } from "@/features/admin/users/hooks/use-user-mutations";
import type { AdminRoleOption } from "@/features/admin/users/types";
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
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";

type CreateUserDialogProps = {
    open: boolean;
    roles: AdminRoleOption[];
    onOpenChange: (open: boolean) => void;
};

export default function CreateUserDialog({
    open,
    roles,
    onOpenChange,
}: CreateUserDialogProps) {
    const createUser = useCreateUser();
    const defaultRoleId =
        roles.find((role) => role.slug === "cashier")?.id ?? roles[0]?.id ?? "";
    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<CreateUserInput>({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            name: "",
            username: "",
            password: "",
            roleId: defaultRoleId,
        },
    });
    const busy = isSubmitting || createUser.isPending;

    useEffect(() => {
        if (open) {
            reset({
                name: "",
                username: "",
                password: "",
                roleId: defaultRoleId,
            });
        }
    }, [open, reset, defaultRoleId]);

    const onSubmit: SubmitHandler<CreateUserInput> = async (values) => {
        try {
            const user = await createUser.mutateAsync(values);
            toast.success(`${user.name} can now sign in.`);
            onOpenChange(false);
        } catch (cause) {
            setError("root", { message: errorMessage(cause) });
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => !busy && onOpenChange(next)}
        >
            <DialogContent className="sm:max-w-md">
                <form
                    className="flex flex-col gap-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <DialogHeader>
                        <DialogTitle>Add user</DialogTitle>
                        <DialogDescription>
                            Create an admin account and choose what it can
                            access. They can change their password from the
                            Account page.
                        </DialogDescription>
                    </DialogHeader>

                    <Field>
                        <FieldLabel htmlFor="new-user-name">Name</FieldLabel>
                        <Input
                            id="new-user-name"
                            autoComplete="off"
                            autoFocus
                            maxLength={100}
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        <FieldError>{errors.name?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="new-user-username">
                            Username
                        </FieldLabel>
                        <Input
                            id="new-user-username"
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            maxLength={64}
                            className="font-mono"
                            aria-invalid={Boolean(errors.username)}
                            {...register("username")}
                        />
                        <FieldError>{errors.username?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="new-user-password">
                            Temporary password
                        </FieldLabel>
                        <PasswordInput
                            id="new-user-password"
                            autoComplete="new-password"
                            maxLength={256}
                            aria-invalid={Boolean(errors.password)}
                            {...register("password")}
                        />
                        <FieldError>{errors.password?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="new-user-role">Role</FieldLabel>
                        <Controller
                            control={control}
                            name="roleId"
                            render={({ field }) => (
                                <Select
                                    items={roles.map((role) => ({
                                        value: role.id,
                                        label: role.name,
                                    }))}
                                    value={field.value}
                                    onValueChange={(value) =>
                                        field.onChange(value)
                                    }
                                >
                                    <SelectTrigger
                                        id="new-user-role"
                                        ref={field.ref}
                                        className="h-12 w-full"
                                        onBlur={field.onBlur}
                                        aria-invalid={Boolean(errors.roleId)}
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {roles.map((role) => (
                                            <SelectItem
                                                key={role.id}
                                                value={role.id}
                                            >
                                                {role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        <FieldError>{errors.roleId?.message}</FieldError>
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
                            {busy ? "Adding..." : "Add user"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
