import { AdminShell } from "@/features/admin/components/admin-shell";
import { getCurrentAdmin } from "@/features/admin/auth/session";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

export default async function AdminPanelLayout({
    children,
}: {
    children: ReactNode;
}) {
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/admin/login");
    return <AdminShell admin={admin}>{children}</AdminShell>;
}
