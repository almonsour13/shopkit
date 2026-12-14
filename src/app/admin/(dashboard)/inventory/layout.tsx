import InventoryTabs from "@/features/admin/inventory/components/inventory-tabs";
import AdminPage from "@/layouts/admin/admin-page";
import AdminPageContent from "@/layouts/admin/admin-page-content";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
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
