import AccountPasswordCard from "@/features/admin/account/components/account-password-card";
import { createRouteMetadata } from "@/config/route-metadata";

export const metadata = createRouteMetadata(
    "Account",
    "Manage your admin profile and password.",
);
import AccountProfileCard from "@/features/admin/account/components/account-profile-card";
import { getCurrentAdmin } from "@/features/auth/session";
import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import { redirect } from "next/navigation";

export default async function AdminAccountPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    return (
        <AdminPage>
            <AdminPageHeader title="Account">
                <h1>Account</h1>
            </AdminPageHeader>

            <AdminPageContent contentClassName="grid flex-1 content-start gap-4 lg:grid-cols-2">
                <div className="">
                    <AccountProfileCard
                        name={admin.name}
                        username={admin.username}
                        createdAt={admin.createdAt}
                    />
                </div>
                <AccountPasswordCard />
            </AdminPageContent>
        </AdminPage>
    );
}
