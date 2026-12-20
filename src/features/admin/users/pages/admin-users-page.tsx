"use client";

import { AdminPage, AdminPageContent, AdminPageHeader } from "@/features/admin";
import CreateUserDialog from "@/features/admin/users/components/create-user-dialog";
import EditUserDialog from "@/features/admin/users/components/edit-user-dialog";
import ResetUserPasswordDialog from "@/features/admin/users/components/reset-user-password-dialog";
import UserDetailsDialog from "@/features/admin/users/components/user-details-dialog";
import UserStatusDialog from "@/features/admin/users/components/user-status-dialog";
import UsersTable from "@/features/admin/users/components/users-table";
import { useAdminUsers } from "@/features/admin/users/hooks/use-admin-users";
import type { AdminUser } from "@/features/admin/users/types";
import { useHasPermission } from "@/features/auth";
import { EmptyState } from "@/shared/components/empty-state";
import { ErrorState } from "@/shared/components/error-state";
import { SearchInput } from "@/shared/components/search-input";
import { TableSkeleton } from "@/shared/components/table-skeleton";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { errorMessage } from "@/shared/lib/api";
import { ChevronDown, Plus } from "lucide-react";
import { useMemo, useState } from "react";

type StatusFilter = "all" | "active" | "inactive";

const STATUS_ITEMS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Deactivated" },
];

type AdminUsersPageProps = {
    currentUserId: string;
};

export default function AdminUsersPage({ currentUserId }: AdminUsersPageProps) {
    const canManage = useHasPermission("users.manage");
    const { data, isPending, isError, error, refetch } = useAdminUsers();
    const users = useMemo(() => data?.items ?? [], [data]);
    const roles = data?.roles ?? [];

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [roleFilter, setRoleFilter] = useState("all");
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState<AdminUser | null>(null);
    const [viewing, setViewing] = useState<AdminUser | null>(null);
    const [resetting, setResetting] = useState<AdminUser | null>(null);
    const [toggling, setToggling] = useState<AdminUser | null>(null);

    const activeCount = users.filter((user) => user.isActive).length;
    const inactiveCount = users.length - activeCount;
    const hasFilters =
        search.trim() !== "" || statusFilter !== "all" || roleFilter !== "all";

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();
        return users.filter((user) => {
            const matchesSearch =
                !query ||
                user.name.toLowerCase().includes(query) ||
                user.username.toLowerCase().includes(query);
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" ? user.isActive : !user.isActive);
            const matchesRole =
                roleFilter === "all" || user.role?.id === roleFilter;
            return matchesSearch && matchesStatus && matchesRole;
        });
    }, [users, search, statusFilter, roleFilter]);

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setRoleFilter("all");
    };

    const roleItems = [
        { value: "all", label: "All roles" },
        ...roles.map((role) => ({ value: role.id, label: role.name })),
    ];

    return (
        <AdminPage>
            <AdminPageHeader title="Users">
                <h1>Users</h1>
                {canManage && (
                    <Button
                        type="button"
                        size="xl"
                        className="ml-auto shrink-0"
                        aria-label="Add user"
                        onClick={() => setCreating(true)}
                    >
                        <span className="hidden sm:block">Add user</span>
                        <Plus className="size-5" aria-hidden />
                    </Button>
                )}
            </AdminPageHeader>
            <AdminPageContent>
                {isPending ? (
                    <TableSkeleton label="Loading users" />
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                    />
                ) : (
                    <>
                        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                            <SearchInput
                                search={search}
                                onSearchChange={setSearch}
                                label="Search users"
                                placeholder="Search by name or username..."
                                className="w-full lg:max-w-sm"
                            />
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    {/* Role filter */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xl"
                                                className="min-w-36 justify-between"
                                                aria-label="Filter by role"
                                            >
                                                {roleItems.find(
                                                    (item) =>
                                                        item.value ===
                                                        roleFilter,
                                                )?.label ?? "All roles"}
                                                <ChevronDown className="size-4 text-muted-foreground" />
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="min-w-40"
                                        >
                                            <DropdownMenuRadioGroup
                                                value={roleFilter}
                                                onValueChange={setRoleFilter}
                                            >
                                                {roleItems.map((item) => (
                                                    <DropdownMenuRadioItem
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </DropdownMenuRadioItem>
                                                ))}
                                            </DropdownMenuRadioGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* Status filter */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="xl"
                                                className="min-w-36 justify-between"
                                                aria-label="Filter by status"
                                            >
                                                {STATUS_ITEMS.find(
                                                    (item) =>
                                                        item.value ===
                                                        statusFilter,
                                                )?.label ?? "All statuses"}
                                                <ChevronDown className="size-4 text-muted-foreground" />
                                            </Button>
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="min-w-40"
                                        >
                                            <DropdownMenuRadioGroup
                                                value={statusFilter}
                                                onValueChange={(value) =>
                                                    setStatusFilter(
                                                        value as StatusFilter,
                                                    )
                                                }
                                            >
                                                {STATUS_ITEMS.map((item) => (
                                                    <DropdownMenuRadioItem
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </DropdownMenuRadioItem>
                                                ))}
                                            </DropdownMenuRadioGroup>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>

                        <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground tabular-nums">
                                {activeCount}
                            </span>{" "}
                            active ·{" "}
                            <span className="font-medium text-foreground tabular-nums">
                                {inactiveCount}
                            </span>{" "}
                            deactivated ·{" "}
                            <span className="font-medium text-foreground tabular-nums">
                                {users.length}
                            </span>{" "}
                            total
                        </p>

                        {filteredUsers.length > 0 ? (
                            <UsersTable
                                users={filteredUsers}
                                currentUserId={currentUserId}
                                canManage={canManage}
                                onView={setViewing}
                                onEdit={setEditing}
                                onResetPassword={setResetting}
                                onToggleStatus={setToggling}
                            />
                        ) : hasFilters ? (
                            <EmptyState
                                title="No matching users"
                                description="Try another name, username, role, or status."
                                action={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={clearFilters}
                                    >
                                        Clear filters
                                    </Button>
                                }
                            />
                        ) : (
                            <EmptyState
                                title="No users yet"
                                description="Add an admin account to get started."
                            />
                        )}
                    </>
                )}
            </AdminPageContent>

            <CreateUserDialog
                open={creating}
                roles={roles}
                onOpenChange={setCreating}
            />
            <EditUserDialog
                key={editing?.id ?? "edit-closed"}
                user={editing}
                roles={roles}
                currentUserId={currentUserId}
                onOpenChange={(open) => !open && setEditing(null)}
            />
            <ResetUserPasswordDialog
                key={resetting?.id ?? "reset-closed"}
                user={resetting}
                onOpenChange={(open) => !open && setResetting(null)}
            />
            <UserStatusDialog
                key={toggling?.id ?? "status-closed"}
                user={toggling}
                onOpenChange={(open) => !open && setToggling(null)}
            />
            <UserDetailsDialog
                userId={viewing?.id ?? null}
                onOpenChange={(open) => !open && setViewing(null)}
            />
        </AdminPage>
    );
}
