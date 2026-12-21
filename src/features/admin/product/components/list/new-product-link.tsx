"use client";

import AdminHeaderAction from "@/features/admin/components/admin-header-action";
import { useHasPermission } from "@/features/auth";

type NewProductLinkProps = {
    className?: string;
};

export default function NewProductLink({ className }: NewProductLinkProps) {
    const canManage = useHasPermission("products.manage");
    if (!canManage) return null;

    return (
        <AdminHeaderAction
            label="New product"
            href="/admin/products/new"
            className={className}
        />
    );
}
