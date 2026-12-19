import { AdminSidebarProvider } from "@/features/admin";
import { getCurrentAdmin } from "@/features/auth/session";
import AdminSidebar from "@/layouts/admin/admin-sidebar";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

export const metadata: Metadata = {
    manifest: "/admin/manifest.webmanifest",
    icons: {
        icon: "/logo-icon.svg",
        apple: "/admin-app-icon-192.png",
    },
};

type ProtectedDashboardProps = {
    children: ReactNode;
};

async function ProtectedDashboard({ children }: ProtectedDashboardProps) {
    const admin = await getCurrentAdmin();

    if (!admin) redirect("/login");

    return (
        <AdminSidebarProvider>
            <div className="flex h-svh bg-sidebar">
                <AdminSidebar />
                <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
                    {children}
                </main>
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
