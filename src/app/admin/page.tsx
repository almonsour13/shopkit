import { Suspense } from "react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { getCurrentAdmin } from "@/features/auth/session";
import { redirect } from "next/navigation";

async function TemporaryAdminContent() {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
            <h1 className="text-2xl font-semibold">Temporary admin page</h1>
            <p className="text-muted-foreground">
                Signed in as {admin.name} ({admin.username}).
            </p>
            <p className="text-sm text-muted-foreground">
                Admin tools are currently unavailable.
            </p>
            <LogoutButton />
        </main>
    );
}

export default function TemporaryAdminPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-dvh items-center justify-center p-6">
                    <p role="status">Checking your session...</p>
                </main>
            }
        >
            <TemporaryAdminContent />
        </Suspense>
    );
}
