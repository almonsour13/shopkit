"use client";

import PermissionMatrix from "@/features/admin/roles/components/permission-matrix";
import {
    useCreateRole,
    useUpdateRole,
} from "@/features/admin/roles/hooks/use-admin-roles";
import { roleSchema, type RoleFormValues } from "@/features/admin/roles/schema";
import type { AdminRole } from "@/features/admin/roles/types";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { errorMessage } from "@/shared/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import {
    Controller,
    useForm,
    useWatch,
    type SubmitHandler,
} from "react-hook-form";
import { toast } from "sonner";

type RoleDialogProps = {
    open: boolean;
    /** null creates a new role; otherwise edits this role. */
    role: AdminRole | null;
    onOpenChange: (open: boolean) => void;
};

export default function RoleDialog({
    open,
    role,
    onOpenChange,
}: RoleDialogProps) {
    const createRole = useCreateRole();
    const updateRole = useUpdateRole();
    const isEdit = Boolean(role);
    const builtIn = Boolean(role?.isSystem);
    const {
        register,
        control,
        handleSubmit,
        reset,
        setValue,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<RoleFormValues>({
        resolver: zodResolver(roleSchema),
        defaultValues: { name: "", description: "", permissions: [], dataScopes: { sales: "OWN" } },
    });
    const permissions = useWatch({ control, name: "permissions" }) ?? [];
    const busy = isSubmitting || createRole.isPending || updateRole.isPending;

    useEffect(() => {
        if (!open) return;
        reset({
            name: role?.name ?? "",
            description: role?.description ?? "",
            permissions: role?.permissions ?? [],
            dataScopes: role?.dataScopes ?? { sales: "OWN" },
        });
    }, [open, role, reset]);

    const onSubmit: SubmitHandler<RoleFormValues> = async (values) => {
        try {
            if (role) {
                await updateRole.mutateAsync({ id: role.id, data: values });
                toast.success("Role updated.");
            } else {
                await createRole.mutateAsync(values);
                toast.success("Role created.");
            }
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
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                <form
                    className="flex flex-col gap-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <DialogHeader>
                        <DialogTitle>
                            {isEdit ? "Edit role" : "Add role"}
                        </DialogTitle>
                        <DialogDescription>
                            {isEdit
                                ? "Change the role's description or the permissions it grants."
                                : "Name the role and tick the sections and actions it should allow."}
                        </DialogDescription>
                    </DialogHeader>

                    <Field>
                        <FieldLabel htmlFor="role-name">Name</FieldLabel>
                        <Input
                            id="role-name"
                            autoComplete="off"
                            autoFocus={!isEdit}
                            readOnly={builtIn}
                            maxLength={100}
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        {builtIn ? (
                            <FieldDescription>
                                Built-in roles can&apos;t be renamed.
                            </FieldDescription>
                        ) : null}
                        <FieldError>{errors.name?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="role-description">
                            Description
                        </FieldLabel>
                        <Textarea
                            id="role-description"
                            rows={2}
                            maxLength={255}
                            placeholder="Who is this role for?"
                            aria-invalid={Boolean(errors.description)}
                            {...register("description")}
                        />
                        <FieldError>{errors.description?.message}</FieldError>
                    </Field>

                    <Field>
                        <FieldLabel>Sales data access</FieldLabel>
                        <FieldDescription>Control which sales records members of this role can see. This is enforced by the server.</FieldDescription>
                        <select aria-label="Sales data access" className="h-10 rounded-md border bg-background px-3 text-sm" disabled={role?.isSuperAdmin} {...register("dataScopes.sales")}>
                            <option value="ALL">All sales</option>
                            <option value="OWN">Only sales they recorded</option>
                            <option value="NONE">No sales records</option>
                        </select>
                    </Field>
                    <Field>
                        <FieldLabel>Permissions</FieldLabel>
                        <Controller
                            control={control}
                            name="permissions"
                            render={() => (
                                <PermissionMatrix
                                    value={permissions}
                                    onChange={(next) =>
                                        setValue("permissions", next, {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        })
                                    }
                                />
                            )}
                        />
                        <FieldError>
                            {errors.permissions?.message as
                                | string
                                | undefined}
                        </FieldError>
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
                            {busy
                                ? "Saving..."
                                : isEdit
                                  ? "Save role"
                                  : "Add role"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
