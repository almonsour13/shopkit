import type { AdminRole } from "@/features/admin/roles/types";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/shared/components/ui/card";
import { PERMISSION_GROUPS } from "@/shared/lib/permissions";
import { Lock, Pencil, ShieldCheck, Trash2 } from "lucide-react";

type RoleCardProps = {
    role: AdminRole;
    canManage: boolean;
    onEdit: (role: AdminRole) => void;
    onDelete: (role: AdminRole) => void;
};

export default function RoleCard({
    role,
    canManage,
    onEdit,
    onDelete,
}: RoleCardProps) {
    const selected = new Set(role.permissions);
    const summary = PERMISSION_GROUPS.map((group) => ({
        label: group.group,
        count: group.permissions.filter((permission) =>
            selected.has(permission.key),
        ).length,
    })).filter((group) => group.count > 0);

    return (
        <Card className="flex flex-col gap-0">
            <CardHeader className="border-b">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <ShieldCheck className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0">
                            <h2 className="truncate text-lg font-semibold tracking-tight">
                                {role.name}
                            </h2>
                            <p className="text-xs text-muted-foreground tabular-nums">
                                {role.userCount}{" "}
                                {role.userCount === 1 ? "user" : "users"}
                            </p>
                        </div>
                    </div>
                    {role.isSuperAdmin ? (
                        <Badge>Full access</Badge>
                    ) : role.isSystem ? (
                        <Badge variant="secondary">Built-in</Badge>
                    ) : (
                        <Badge variant="outline">Custom</Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4">
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                    {role.description || "No description."}
                </p>

                <div>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Permissions
                    </p>
                    {role.isSuperAdmin ? (
                        <p className="flex items-center gap-1.5 text-sm">
                            <Lock className="size-3.5" aria-hidden />
                            Every permission, always included
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-1.5">
                            {summary.map((group) => (
                                <Badge key={group.label} variant="secondary">
                                    {group.label} · {group.count}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>

                {(canManage || role.isSuperAdmin) && (
                    <div className="mt-auto flex items-center justify-end gap-2 border-t pt-4">
                        {role.isSuperAdmin ? (
                            <p className="text-xs text-muted-foreground">
                                Locked to all permissions
                            </p>
                        ) : (
                            <>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onEdit(role)}
                                >
                                    <Pencil className="size-3.5" aria-hidden />
                                    Edit
                                </Button>
                                {!role.isSystem && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => onDelete(role)}
                                    >
                                        <Trash2
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        Delete
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
