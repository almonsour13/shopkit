"use client";

import {
    UserRoleBadge,
    UserStatusBadge,
} from "@/features/admin/users/components/user-badges";
import UserAvatar from "@/features/admin/users/components/user-avatar";
import { useAdminUserDetails } from "@/features/admin/users/hooks/use-admin-users";
import { DateText } from "@/shared/components/date-text";
import { ErrorState } from "@/shared/components/error-state";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog";
import { errorMessage } from "@/shared/lib/api";

type UserDetailsDialogProps = {
    userId: string | null;
    onOpenChange: (open: boolean) => void;
};

export default function UserDetailsDialog({
    userId,
    onOpenChange,
}: UserDetailsDialogProps) {
    const { data: user, isPending, isError, error, refetch } =
        useAdminUserDetails(userId);

    const activityRows = user
        ? [
              { label: "Products added", value: user.activity.productsAdded },
              {
                  label: "Online orders reviewed",
                  value: user.activity.onlineOrdersReviewed,
              },
              { label: "POS sales", value: user.activity.walkInSales },
              { label: "Stock updates", value: user.activity.stockUpdates },
          ]
        : [];

    return (
        <Dialog open={Boolean(userId)} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>User details</DialogTitle>
                    <DialogDescription>
                        Account information and recent activity in the
                        dashboard.
                    </DialogDescription>
                </DialogHeader>

                {isPending ? (
                    <p role="status" className="text-sm text-muted-foreground">
                        Loading user...
                    </p>
                ) : isError ? (
                    <ErrorState
                        message={errorMessage(error)}
                        onRetry={() => refetch()}
                        retrySize="sm"
                    />
                ) : user ? (
                    <div className="flex flex-col gap-5">
                        <div className="flex items-center gap-4">
                            <UserAvatar
                                name={user.name}
                                active={user.isActive}
                                className="size-14 text-lg"
                            />
                            <div className="min-w-0">
                                <h2 className="truncate text-xl font-semibold tracking-tight">
                                    {user.name}
                                </h2>
                                <p className="truncate font-mono text-sm text-muted-foreground">
                                    @{user.username}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <UserRoleBadge
                                        role={user.role}
                                        isSuperAdmin={user.isSuperAdmin}
                                    />
                                    <UserStatusBadge isActive={user.isActive} />
                                    {user.isOwner && (
                                        <Badge variant="outline">
                                            Primary owner
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        <dl className="divide-y rounded-lg border px-3 text-sm">
                            <div className="flex items-baseline justify-between gap-4 py-2.5">
                                <dt className="text-muted-foreground">
                                    Last sign-in
                                </dt>
                                <dd className="font-medium">
                                    {user.lastLoginAt ? (
                                        <DateText value={user.lastLoginAt} />
                                    ) : (
                                        "Never"
                                    )}
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4 py-2.5">
                                <dt className="text-muted-foreground">
                                    Last active
                                </dt>
                                <dd className="font-medium">
                                    {user.activity.lastActiveAt ? (
                                        <DateText
                                            value={user.activity.lastActiveAt}
                                        />
                                    ) : (
                                        "No recorded activity"
                                    )}
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-4 py-2.5">
                                <dt className="text-muted-foreground">
                                    Member since
                                </dt>
                                <dd className="font-medium">
                                    <DateText
                                        value={user.createdAt}
                                        variant="long"
                                    />
                                </dd>
                            </div>
                            {user.deactivatedAt && (
                                <div className="flex items-baseline justify-between gap-4 py-2.5">
                                    <dt className="text-muted-foreground">
                                        Deactivated
                                    </dt>
                                    <dd className="font-medium">
                                        <DateText value={user.deactivatedAt} />
                                    </dd>
                                </div>
                            )}
                        </dl>

                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                Last {user.activity.days} days
                            </p>
                            <dl className="grid grid-cols-2 gap-2">
                                {activityRows.map((row) => (
                                    <div
                                        key={row.label}
                                        className="rounded-lg border px-3 py-2.5"
                                    >
                                        <dt className="text-xs text-muted-foreground">
                                            {row.label}
                                        </dt>
                                        <dd className="text-xl font-semibold tabular-nums">
                                            {row.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                ) : null}

                <DialogFooter>
                    <Button
                        type="button"
                        size="xl"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
