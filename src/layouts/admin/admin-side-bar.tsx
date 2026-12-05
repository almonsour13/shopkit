"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import Logo from "@/shared/components/logo";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "cn";
import {
    Boxes,
    LayoutDashboard,
    Package,
    Settings,
    Store,
    Tags,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";

type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    /** Match only this exact path (the dashboard root would match everything). */
    exact?: boolean;
};

export const NAV: NavItem[] = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: Tags },
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Account", href: "/admin/account", icon: Settings },
];

const isActive = (pathname: string, { href, exact }: NavItem) =>
    exact
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

const itemClass = (active = false) =>
    cn(
        buttonVariants({ variant: active ? "default" : "ghost", size: "lg" }),
        "h-10 w-full justify-start gap-2 px-3",
    );
export default function AdminSideBar() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();
    return (
        <aside className="fixed md:sticky top-0 -left-64 md:left-0 h-screen w-80 shrink-0 self-start border-r">
            <div className="flex h-full flex-col">
                <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                    <Logo className="w-10" />
                    <span className="text-xl font-medium">Ethan Fishing</span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                        Admin
                    </span>
                </div>{" "}
                <nav
                    aria-label="Admin"
                    className="flex flex-1 flex-col gap-1 overflow-y-auto p-2"
                >
                    {NAV.map((item) => {
                        const active = isActive(pathname, item);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                prefetch={true}
                                aria-current={active ? "page" : undefined}
                                className={itemClass(active)}
                            >
                                <item.icon
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="flex flex-col gap-2 border-t p-2">
                    <Link
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={itemClass()}
                    >
                        <Store className="size-4 shrink-0" aria-hidden="true" />
                        View store
                    </Link>

                    {user && (
                        <div className="min-w-0 px-3 py-1">
                            <p className="truncate text-sm font-medium">
                                {user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                @{user.username}
                            </p>
                        </div>
                    )}

                    <Button
                        variant="outline"
                        className="w-full"
                        disabled={isLoggingOut}
                        onClick={() =>
                            startTransition(async () => {
                                await logout();
                            })
                        }
                    >
                        {isLoggingOut ? "Logging out..." : "Logout"}
                    </Button>
                </div>
            </div>
        </aside>
    );
}
