import { PosPage } from "@/features/admin/pos";
import { requireAdminPage } from "@/features/auth/session";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "POS",
    robots: { index: false, follow: false },
};

export default async function Page() {
    await requireAdminPage();

    return <PosPage />;
}
