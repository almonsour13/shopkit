"use client";

import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import DeleteRoleDialog from "@/features/admin/roles/components/delete-role-dialog";
import RoleCard from "@/features/admin/roles/components/role-card";
import RoleDialog from "@/features/admin/roles/components/role-dialog";
import { useAdminRoles } from "@/features/admin/roles/hooks/use-admin-roles";
import type { AdminRole } from "@/features/admin/roles/types";
import { useHasPermission } from "@/features/auth";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import { errorMessage } from "@/shared/lib/api";
import { Plus } from "lucide-react";
import { useState } from "react";

export default function AdminRolesPage() {
    const canManage = useHasPermission("roles.manage");
    const { data, isPending, isError, error, refetch } = useAdminRoles();
    const roles = data?.items ?? [];

    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogRole, setDialogRole] = useState<AdminRole | null>(null);
    const [deleting, setDeleting] = useState<AdminRole | null>(null);

    const openCreate = () => {
        setDialogRole(null);
        setDialogOpen(true);
    };

    const openEdit = (role: AdminRole) => {
        setDialogRole(role);
        setDialogOpen(true);
    };

    return (
        <AdminPage>
            <AdminPageHeader title="Roles">
                <h1>Roles</h1>
                {canManage && (
                    <Button
                        type="button"
                        size="xl"
                        className="ml-auto shrink-0"
                        aria-label="Add role"
                        onClick={openCreate}
                    >
                        <span className="hidden sm:block">Add role</span>
                        <Plus className="size-5" aria-hidden />
                    </Button>
                )}
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <TableSkeleton label="Loading roles" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : roles.length === 0 ? (
                    <EmptyState
                        title="No roles yet"
                        description="Add a role to start granting access."
                    />
                ) : (
                    <div className="grid content-start gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                        {roles.map((role) => (
                            <RoleCard
                                key={role.id}
                                role={role}
                                canManage={canManage}
                                onEdit={openEdit}
                                onDelete={setDeleting}
                            />
                        ))}
                    </div>
                )}
            </AdminPageContent>

            <RoleDialog
                open={dialogOpen}
                role={dialogRole}
                onOpenChange={(open) => {
                    setDialogOpen(open);
                    if (!open) setDialogRole(null);
                }}
            />
            <DeleteRoleDialog
                key={deleting?.id ?? "closed"}
                role={deleting}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </AdminPage>
    );
}
