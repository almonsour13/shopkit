import { AdminAccessDenied } from "@/features/admin";
import { PosPage } from "@/features/admin/pos";
import { requirePagePermission } from "@/features/auth/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "POS",
    robots: { index: false, follow: false },
};

export default async function Page() {
    const admin = await requirePagePermission("pos.use");
    if (!admin) return <AdminAccessDenied permission="pos.use" />;

    return <PosPage />;
}
