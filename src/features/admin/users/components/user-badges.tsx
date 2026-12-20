import type { AdminUserRole } from "@/features/admin/users/types";
import { Badge } from "@/shared/components/ui/badge";
import { Ban, CircleCheck, ShieldCheck } from "lucide-react";

type UserRoleBadgeProps = {
    role: AdminUserRole | null;
    isSuperAdmin?: boolean;
};

export function UserRoleBadge({ role, isSuperAdmin }: UserRoleBadgeProps) {
    if (!role) {
        return <Badge variant="outline">No role</Badge>;
    }

    return (
        <Badge variant={isSuperAdmin ? "default" : "secondary"}>
            {isSuperAdmin && <ShieldCheck className="size-3" aria-hidden />}
            {role.name}
        </Badge>
    );
}

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
    return isActive ? (
        <Badge variant="secondary" className="text-foreground">
            <CircleCheck className="size-3" aria-hidden />
            Active
        </Badge>
    ) : (
        <Badge variant="destructive">
            <Ban className="size-3" aria-hidden />
            Deactivated
        </Badge>
    );
}
