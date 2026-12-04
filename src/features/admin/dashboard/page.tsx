"use client";

import { AdminPageHeader } from "@/features/admin/components/admin-page-header";
import { Card } from "@/shared/components/ui/card";
import { api } from "@/shared/lib/api";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

interface DashboardSummary {
    products: number;
    categories: number;
    pendingOrders: number;
    adminUsers: number;
}

const SECTIONS = [
    { key: "products", label: "Products", href: "/admin/products" },
    { key: "categories", label: "Categories", href: "/admin/categories" },
    { key: "pendingOrders", label: "Orders awaiting review", href: "/admin/orders" },
    { key: "adminUsers", label: "Admin accounts", href: "/admin/users" },
] as const;

export default function AdminDashboardPage() {
    const { data, isPending, isError } = useQuery({
        queryKey: ["admin", "dashboard"],
        queryFn: async () => (await api.get<DashboardSummary>("/api/admin/dashboard")).data,
    });

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Overview"
                description="Manage the store catalog, review customer orders, and maintain admin access."
            />
            {isError ? (
                <p role="alert" className="text-sm text-destructive">Unable to load the dashboard.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {SECTIONS.map((section) => (
                        <Link key={section.key} href={section.href} className="group">
                            <Card className="h-full p-5 transition-colors group-hover:border-primary/50">
                                <p className="text-sm text-muted-foreground">{section.label}</p>
                                <p className="mt-2 text-3xl font-semibold">
                                    {isPending ? "—" : data?.[section.key] ?? 0}
                                </p>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
