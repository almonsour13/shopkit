import {
    UserRoleBadge,
    UserStatusBadge,
} from "@/features/admin/users/components/user-badges";
import UserAvatar from "@/features/admin/users/components/user-avatar";
import UserRowActions from "@/features/admin/users/components/user-row-actions";
import type { AdminUser } from "@/features/admin/users/types";
import { DateText } from "@/shared/components/date-text";
import { Badge } from "@/shared/components/ui/badge";
import { Card } from "@/shared/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";

type UsersTableProps = {
    users: AdminUser[];
    currentUserId: string;
    canManage: boolean;
    onView: (user: AdminUser) => void;
    onEdit: (user: AdminUser) => void;
    onResetPassword: (user: AdminUser) => void;
    onToggleStatus: (user: AdminUser) => void;
};

export default function UsersTable({
    users,
    currentUserId,
    canManage,
    onView,
    onEdit,
    onResetPassword,
    onToggleStatus,
}: UsersTableProps) {
    return (
        <section aria-label="User list">
            <Card className="overflow-hidden p-0">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead>User</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="hidden md:table-cell">
                                Last sign-in
                            </TableHead>
                            <TableHead className="w-16 text-right">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <UserAvatar
                                            name={user.name}
                                            active={user.isActive}
                                        />
                                        <div className="min-w-0">
                                            <p className="flex items-center gap-2 font-medium">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onView(user)
                                                    }
                                                    className="truncate text-left hover:underline"
                                                >
                                                    {user.name}
                                                </button>
                                                {user.id === currentUserId && (
                                                    <Badge variant="outline">
                                                        You
                                                    </Badge>
                                                )}
                                            </p>
                                            <p className="truncate font-mono text-xs text-muted-foreground">
                                                @{user.username}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <UserRoleBadge
                                        role={user.role}
                                        isSuperAdmin={user.isSuperAdmin}
                                    />
                                </TableCell>
                                <TableCell>
                                    <UserStatusBadge isActive={user.isActive} />
                                </TableCell>
                                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                                    {user.lastLoginAt ? (
                                        <DateText value={user.lastLoginAt} />
                                    ) : (
                                        "Never"
                                    )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <UserRowActions
                                        user={user}
                                        users={users}
                                        currentUserId={currentUserId}
                                        canManage={canManage}
                                        onView={onView}
                                        onEdit={onEdit}
                                        onResetPassword={onResetPassword}
                                        onToggleStatus={onToggleStatus}
                                    />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </section>
    );
}
