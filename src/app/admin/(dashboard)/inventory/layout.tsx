import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import InventoryTabs from "@/features/admin/inventory/components/inventory-tabs";
import { requireAdminPage } from "@/features/auth/session";
import type { ReactNode } from "react";

type InventoryLayoutProps = {
    children: ReactNode;
};

export default async function Layout({ children }: InventoryLayoutProps) {
    await requireAdminPage();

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
