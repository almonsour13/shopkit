import InventoryTabs from "@/features/admin/inventory/components/inventory-tabs";
import AdminPageHeader from "@/layouts/admin/admin-page-header";
import type { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
    return (
        <section className="flex flex-col">
            <AdminPageHeader title="Inventory">
                <h1>Inventory</h1>
            </AdminPageHeader>

            <div className="flex flex-1 flex-col gap-4 p-4">
                <InventoryTabs />
                {children}
            </div>
        </section>
    );
}
