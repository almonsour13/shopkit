"use client";

import { api } from "@/shared/lib/api";
import { Button } from "@/shared/components/ui/button";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

const NAV_ITEMS = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/categories", label: "Categories" },
    { href: "/admin/orders", label: "Orders" },
    { href: "/admin/users", label: "Admin users" },
];

export interface AdminIdentity {
    id: string;
    name: string;
    username: string;
}

export function AdminShell({
    admin,
    children,
}: {
    admin: AdminIdentity;
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    async function signOut() {
        try {
            await api.post("/api/admin/auth/logout");
            router.replace("/admin/login");
            router.refresh();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not sign out.");
        }
    }

    return (
        <div className="min-h-screen bg-muted/30">
            <header className="border-b bg-background">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center justify-between gap-4">
                        <Link href="/admin" className="font-semibold tracking-tight">
                            Ethan Fishing <span className="text-muted-foreground">/ Admin</span>
                        </Link>
                        <Button
                            variant="outline"
                            size="sm"
                            className="sm:hidden"
                            onClick={signOut}
                        >
                            Sign out
                        </Button>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <p className="text-sm text-muted-foreground">
                            {admin.name} <span className="hidden sm:inline">({admin.username})</span>
                        </p>
                        <Button variant="outline" size="sm" className="hidden sm:inline-flex" onClick={signOut}>
                            Sign out
                        </Button>
                    </div>
                </div>
                <nav aria-label="Admin navigation" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3">
                    {NAV_ITEMS.map((item) => {
                        const active =
                            item.href === "/admin"
                                ? pathname === item.href
                                : pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={`shrink-0 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                                    active
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </header>
            <main className="mx-auto w-full max-w-7xl px-4 py-8">{children}</main>
        </div>
    );
}
