import { getCurrentAdmin } from "@/features/auth/session";
import AdminSidebar from "@/layouts/admin/admin-sidebar";
import { AdminSidebarProvider } from "@/layouts/admin/admin-sidebar-provider";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

async function ProtectedDashboard({ children }: { children: ReactNode }) {
    const admin = await getCurrentAdmin();

    if (!admin) redirect("/login");

    return (
        <AdminSidebarProvider>
            <div className="flex min-h-screen">
                <AdminSidebar />

                <main className="min-w-0 flex-1 bg-background">{children}</main>
            </div>
        </AdminSidebarProvider>
    );
}

export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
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
