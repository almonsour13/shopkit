"use client";

import { useSetUserStatus } from "@/features/admin/users/hooks/use-user-mutations";
import type { AdminUser } from "@/features/admin/users/types";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { FieldError } from "@/shared/components/ui/field";
import { errorMessage } from "@/shared/lib/api";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

type UserStatusDialogProps = {
    user: AdminUser | null;
    onOpenChange: (open: boolean) => void;
};

export default function UserStatusDialog({
    user,
    onOpenChange,
}: UserStatusDialogProps) {
    const setStatus = useSetUserStatus();
    const [error, setError] = useState<string | null>(null);
    const busy = setStatus.isPending;
    const deactivating = Boolean(user?.isActive);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!user) return;
        setError(null);
        try {
            await setStatus.mutateAsync({
                id: user.id,
                data: { isActive: !deactivating },
            });
            toast.success(
                deactivating
                    ? `${user.name} has been deactivated.`
                    : `${user.name} can sign in again.`,
            );
            onOpenChange(false);
        } catch (cause) {
            setError(errorMessage(cause));
        }
    };

    return (
        <Dialog
            open={Boolean(user)}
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
                        <DialogTitle>
                            {deactivating
                                ? `Deactivate ${user?.name}?`
                                : `Reactivate ${user?.name}?`}
                        </DialogTitle>
                        <DialogDescription>
                            {deactivating
                                ? "They'll be signed out immediately and won't be able to sign in until reactivated. Their orders and history stay intact."
                                : "They'll be able to sign in again with their existing password."}
                        </DialogDescription>
                    </DialogHeader>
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
                            variant={deactivating ? "destructive" : "default"}
                            disabled={busy}
                        >
                            {busy
                                ? deactivating
                                    ? "Deactivating..."
                                    : "Reactivating..."
                                : deactivating
                                  ? "Deactivate user"
                                  : "Reactivate user"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
