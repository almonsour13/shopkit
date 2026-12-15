import InventoryTabs from "@/features/admin/inventory/components/inventory-tabs";
import {
    AdminPage,
    AdminPageContent,
    AdminPageHeader,
} from "@/features/admin";
import type { ReactNode } from "react";

type InventoryLayoutProps = {
    children: ReactNode;
};

export default function Layout({ children }: InventoryLayoutProps) {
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
