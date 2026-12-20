import {
    AdminAccessDenied,
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import InventoryTabs from "@/features/admin/inventory/components/inventory-tabs";
import { requirePagePermission } from "@/features/auth/session";
import type { ReactNode } from "react";

type InventoryLayoutProps = {
    children: ReactNode;
};

export default async function Layout({ children }: InventoryLayoutProps) {
    const admin = await requirePagePermission("inventory.view");
    if (!admin) return <AdminAccessDenied permission="inventory.view" />;

    return (
        <AdminPage>
            <AdminPageHeader title="Inventory">
                <h1>Inventory</h1>
            </AdminPageHeader>

            <AdminPageContent>
                <InventoryTabs />
                {children}
            </AdminPageContent>
        </AdminPage>
    );
}
