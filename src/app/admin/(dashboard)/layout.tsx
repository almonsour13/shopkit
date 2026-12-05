import { getCurrentAdmin } from "@/features/auth/session";
import AdminSideBar from "@/layouts/admin/admin-side-bar";
import AdminTopBar from "@/layouts/admin/admin-top-bar";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

async function ProtectedDashboard({ children }: { children: ReactNode }) {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");

    return (
        <div className="flex min-h-screen">
            <AdminSideBar />
            <main className="min-w-0 flex-1">
                <AdminTopBar />
                {children}
            </main>
        </div>
    );
}

export default function DashboardLayout({
    children,
}: LayoutProps<"/admin">) {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center">
                    <p role="status">Checking your session...</p>
                </main>
            }
        >
            <ProtectedDashboard>{children}</ProtectedDashboard>
        </Suspense>
    );
}
