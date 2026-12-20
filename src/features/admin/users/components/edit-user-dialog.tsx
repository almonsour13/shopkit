"use client";

import {
    updateUserSchema,
    type UpdateUserInput,
} from "@/features/admin/users/schema";
import { useUpdateUser } from "@/features/admin/users/hooks/use-user-mutations";
import type { AdminRoleOption, AdminUser } from "@/features/admin/users/types";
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

type EditUserDialogProps = {
    user: AdminUser | null;
    roles: AdminRoleOption[];
    currentUserId: string;
    onOpenChange: (open: boolean) => void;
};

export default function EditUserDialog({
    user,
    roles,
    currentUserId,
    onOpenChange,
}: EditUserDialogProps) {
    const updateUser = useUpdateUser();
    const {
        register,
        control,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<UpdateUserInput>({
        resolver: zodResolver(updateUserSchema),
        defaultValues: { name: "", username: "", roleId: "" },
    });
    const busy = isSubmitting || updateUser.isPending;
    const usernameLocked = Boolean(user?.isOwner);
    const roleLocked = Boolean(
        user?.isOwner || (user && user.id === currentUserId),
    );

    useEffect(() => {
        if (user) {
            reset({
                name: user.name,
                username: user.username,
                roleId: user.role?.id ?? "",
            });
        }
    }, [user, reset]);

    const onSubmit: SubmitHandler<UpdateUserInput> = async (values) => {
        if (!user) return;
        try {
            await updateUser.mutateAsync({ id: user.id, data: values });
            toast.success("User updated.");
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
                        <DialogTitle>Edit user</DialogTitle>
                        <DialogDescription>
                            Update {user?.name ?? "this admin"}&apos;s profile
                            and role. Role changes apply on their next request.
                        </DialogDescription>
                    </DialogHeader>

                    <Field>
                        <FieldLabel htmlFor="edit-user-name">Name</FieldLabel>
                        <Input
                            id="edit-user-name"
                            autoComplete="off"
                            autoFocus
                            maxLength={100}
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        <FieldError>{errors.name?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="edit-user-username">
                            Username
                        </FieldLabel>
                        <Input
                            id="edit-user-username"
                            autoComplete="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            maxLength={64}
                            className="font-mono"
                            disabled={usernameLocked}
                            aria-invalid={Boolean(errors.username)}
                            {...register("username")}
                        />
                        {usernameLocked ? (
                            <FieldDescription>
                                The primary owner&apos;s username is fixed.
                            </FieldDescription>
                        ) : null}
                        <FieldError>{errors.username?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="edit-user-role">Role</FieldLabel>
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
                                    disabled={roleLocked}
                                >
                                    <SelectTrigger
                                        id="edit-user-role"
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
                        {roleLocked ? (
                            <FieldDescription>
                                {user?.isOwner
                                    ? "The primary owner must keep the Super Admin role."
                                    : "You can't change your own role."}
                            </FieldDescription>
                        ) : null}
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
                            {busy ? "Saving..." : "Save changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
