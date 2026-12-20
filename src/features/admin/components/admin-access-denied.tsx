import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { EmptyState } from "@/shared/components/empty-state";
import { buttonVariants } from "@/shared/components/ui/button";
import {
    getPermissionLabel,
    type PermissionKey,
} from "@/shared/lib/permissions";
import { cn } from "@/shared/lib/utils";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

type AdminAccessDeniedProps = {
    permission?: PermissionKey;
};

// Shown when an admin opens a section their role doesn't include.
export default function AdminAccessDenied({
    permission,
}: AdminAccessDeniedProps) {
    const detail = permission
        ? `Your role doesn't include "${getPermissionLabel(permission)}".`
        : "Your role doesn't include access to this page.";

    return (
        <AdminPage>
            <AdminPageHeader title="Access denied">
                <h1>Access denied</h1>
            </AdminPageHeader>
            <AdminPageContent showDescription={false}>
                <EmptyState
                    title="You don't have access to this page"
                    description={`${detail} Ask a super admin if you need it.`}
                    action={
                        <Link
                            href="/admin/account"
                            className={cn(buttonVariants({ size: "xl" }))}
                        >
                            <ShieldAlert className="size-4" aria-hidden />
                            Go to your account
                        </Link>
                    }
                />
            </AdminPageContent>
        </AdminPage>
    );
}
