import { createRouteMetadata } from "@/config/route-metadata";
import AccountActivityCard from "@/features/admin/account/components/account-activity-card";
import AccountNameCard from "@/features/admin/account/components/account-name-card";
import AccountPasswordCard from "@/features/admin/account/components/account-password-card";
import AccountProfileCard from "@/features/admin/account/components/account-profile-card";
import AccountSessionCard from "@/features/admin/account/components/account-session-card";
import { getAdminActivity } from "@/features/admin/account/server";
import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { getCurrentAdmin } from "@/features/auth/session";
import { redirect } from "next/navigation";

export const metadata = createRouteMetadata(
    "Account",
    "Manage your admin profile and password.",
);

export default async function AdminAccountPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    const activity = await getAdminActivity(admin.id);

    return (
        <AdminPage>
            <AdminPageHeader title="Account">
                <h1>Account</h1>
            </AdminPageHeader>

            {/* Two stacks, so a short card doesn't stretch to match a tall one next to it. */}
            <AdminPageContent contentClassName="grid flex-1 content-start gap-4 lg:grid-cols-2 lg:items-start">
                <div className="flex flex-col gap-4">
                    <AccountProfileCard
                        name={admin.name}
                        username={admin.username}
                        roleName={admin.role?.name ?? "No role assigned"}
                        createdAt={admin.createdAt}
                    />
                    <AccountNameCard name={admin.name} />
                    <AccountActivityCard activity={activity} />
                </div>
                <div className="flex flex-col gap-4">
                    <AccountPasswordCard />
                    <AccountSessionCard />
                </div>
            </AdminPageContent>
        </AdminPage>
    );
}
