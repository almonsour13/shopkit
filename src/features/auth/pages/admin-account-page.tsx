import ChangePasswordForm from "@/features/auth/components/change-password-form";
import { getCurrentAdmin } from "@/features/auth/session";
import { AdminPageHeader } from "@/features/admin";
import { BackButton } from "@/shared/components/back-button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { redirect } from "next/navigation";

export default async function AdminAccountPage() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    return (
        <section className="flex flex-col">
            <AdminPageHeader title="Account">
                <BackButton fallbackUrl="/admin" />
                <h1>Account</h1>
            </AdminPageHeader>

            <div className="flex flex-1 flex-col gap-4 p-4">
                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Administrator</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <dt className="text-muted-foreground">Name</dt>
                                <dd className="font-medium">{admin.name}</dd>
                            </div>
                            <div>
                                <dt className="text-muted-foreground">
                                    Username
                                </dt>
                                <dd className="font-medium">
                                    @{admin.username}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="border-b">
                        <CardTitle>Change password</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ChangePasswordForm />
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
