"use client";

import { useDeleteRole } from "@/features/admin/roles/hooks/use-admin-roles";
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
    FieldDescription,
    FieldError,
} from "@/shared/components/ui/field";
import { errorMessage } from "@/shared/lib/api";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

type DeleteRoleDialogProps = {
    role: AdminRole | null;
    onOpenChange: (open: boolean) => void;
};

export default function DeleteRoleDialog({
    role,
    onOpenChange,
}: DeleteRoleDialogProps) {
    const deleteRole = useDeleteRole();
    const [error, setError] = useState<string | null>(null);
    const busy = deleteRole.isPending;
    const hasUsers = Boolean(role && role.userCount > 0);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!role || hasUsers) return;
        setError(null);
        try {
            await deleteRole.mutateAsync(role.id);
            toast.success(`${role.name} deleted.`);
            onOpenChange(false);
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog
            open={Boolean(role)}
            onOpenChange={(open) => {
                if (!busy) {
                    setError(null);
                    onOpenChange(open);
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <form className="flex flex-col gap-5" onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>Delete {role?.name}?</DialogTitle>
                        <DialogDescription>
                            {hasUsers
                                ? `This role is assigned to ${role?.userCount} ${role?.userCount === 1 ? "user" : "users"}. Move them to another role before deleting it.`
                                : "This custom role will be removed. Nobody is assigned to it."}
                        </DialogDescription>
                    </DialogHeader>
                    {hasUsers && (
                        <FieldDescription>
                            Open the Users page, edit each person on this role, and
                            pick a different role.
                        </FieldDescription>
                    )}
                    {error && <FieldError>{error}</FieldError>}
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
                        <Button
                            type="submit"
                            size="xl"
                            variant="destructive"
                            disabled={busy || hasUsers}
                        >
                            {busy ? "Deleting..." : "Delete role"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
