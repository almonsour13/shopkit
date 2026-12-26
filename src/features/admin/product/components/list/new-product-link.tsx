"use client";

import AdminHeaderAction from "@/features/admin/components/admin-header-action";

type NewProductLinkProps = {
    className?: string;
};

export default function NewProductLink({ className }: NewProductLinkProps) {
    return (
        <AdminHeaderAction
            label="New product"
            href="/admin/products/new"
            className={className}
        />
    );
}
