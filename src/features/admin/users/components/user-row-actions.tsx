"use client";

import {
    canManageUserStatus,
    canResetPasswordForUser,
} from "@/features/admin/users/lib/user-guards";
import type { AdminUser } from "@/features/admin/users/types";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
    Ellipsis,
    Eye,
    KeyRound,
    Pencil,
    UserCheck,
    UserX,
} from "lucide-react";

type UserRowActionsProps = {
    user: AdminUser;
    users: AdminUser[];
    currentUserId: string;
    canManage: boolean;
    onView: (user: AdminUser) => void;
    onEdit: (user: AdminUser) => void;
    onResetPassword: (user: AdminUser) => void;
    onToggleStatus: (user: AdminUser) => void;
};

export default function UserRowActions({
    user,
    users,
    currentUserId,
    canManage,
    onView,
    onEdit,
    onResetPassword,
    onToggleStatus,
}: UserRowActionsProps) {
    const statusAllowed =
        canManage && canManageUserStatus(user, users, currentUserId);
    const resetAllowed =
        canManage && canResetPasswordForUser(user, currentUserId);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${user.name}`}
                    />
                }
            >
                <Ellipsis aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onView(user)}>
                    <Eye aria-hidden />
                    View details
                </DropdownMenuItem>
                {canManage && (
                    <>
                        <DropdownMenuItem onClick={() => onEdit(user)}>
                            <Pencil aria-hidden />
                            Edit user
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            disabled={!resetAllowed}
                            onClick={() =>
                                resetAllowed && onResetPassword(user)
                            }
                        >
                            <KeyRound aria-hidden />
                            Reset password
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {user.isActive ? (
                            <DropdownMenuItem
                                variant="destructive"
                                disabled={!statusAllowed}
                                onClick={() =>
                                    statusAllowed && onToggleStatus(user)
                                }
                            >
                                <UserX aria-hidden />
                                Deactivate
                            </DropdownMenuItem>
                        ) : (
                            <DropdownMenuItem
                                disabled={!statusAllowed}
                                onClick={() =>
                                    statusAllowed && onToggleStatus(user)
                                }
                            >
                                <UserCheck aria-hidden />
                                Reactivate
                            </DropdownMenuItem>
                        )}
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
