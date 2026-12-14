"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import Logo from "@/shared/components/logo";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { APP_CONFIG } from "@/shared/lib/app-config";
import { cn } from "cn";
import {
    Boxes,
    LayoutDashboard,
    LogOut,
    Package,
    Settings,
    Store,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { useAdminSidebar } from "./admin-sidebar-provider";

type NavItem = {
    label: string;
    href: string;
    icon: LucideIcon;
    exact?: boolean;
};

export const ADMIN_NAV_ITEMS: NavItem[] = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Orders", href: "/admin/orders", icon: Boxes },
    { label: "Inventory", href: "/admin/inventory", icon: Boxes },
    { label: "Account", href: "/admin/account", icon: Settings },
];

const isNavigationItemActive = (pathname: string, { href, exact }: NavItem) =>
    exact
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

export default function AdminSidebar() {
    const { isOpen, closeSidebar } = useAdminSidebar();
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();

    return (
        <>
            {isOpen && (
                <div
                    onClick={closeSidebar}
                    aria-hidden="true"
                    data-state={isOpen ? "open" : "closed"}
                    className="fixed inset-0 z-40 bg-black/10 transition-opacity duration-200 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0 md:hidden"
                />
            )}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 h-svh w-72 shrink-0 border-qr bg-sidebar transition-transform duration-300 md:static md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full",
                )}
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-16 shrink-0 items-center gap-2.5 border-b mx-2 px-2">
                        <Logo className="w-9" />
                        <div className="min-w-0 leading-tight">
                            <p className="truncate text-lg font-semibold tracking-tight">
                                {APP_CONFIG.name}
                            </p>
                            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                                Admin
                            </p>
                        </div>
                    </div>
                    <nav
                        aria-label="Admin"
                        className="flex flex-1 flex-col gap-1 overflow-y-auto p-2"
                    >
                        {ADMIN_NAV_ITEMS.map((item) => {
                            const active = isNavigationItemActive(
                                pathname,
                                item,
                            );

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    prefetch={true}
                                    aria-current={active ? "page" : undefined}
                                    onClick={closeSidebar}
                                    className={cn(
                                        buttonVariants({
                                            variant: active
                                                ? "default"
                                                : "ghost",
                                            size: "xl",
                                        }),
                                        "w-full justify-start gap-2 px-3",
                                    )}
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

                    <div className="space-y-2 border-t  mx-2 py-4 pt-2">
                        <Link
                            href="/"
                            rel="noopener noreferrer"
                            className={cn(
                                buttonVariants({
                                    variant: "outline",
                                    size: "xl",
                                }),
                                "w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground",
                            )}
                        >
                            <Store
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            View store
                        </Link>

                        <div className="flex items-center gap-3 rounded-md border bg-background p-2">
                            {user && (
                                <>
                                    <span
                                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase text-primary-foreground"
                                        aria-hidden="true"
                                    >
                                        {user.name.charAt(0)}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            @{user.username}
                                        </p>
                                    </div>
                                </>
                            )}
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn("shrink-0", !user && "ml-auto")}
                                disabled={isLoggingOut}
                                aria-label={
                                    isLoggingOut ? "Logging out" : "Logout"
                                }
                                title="Logout"
                                onClick={() => {
                                    startTransition(async () => {
                                        try {
                                            await logout();
                                        } catch {
                                            toast.error(
                                                "Couldn't log out. Please try again.",
                                            );
                                        }
                                    });
                                }}
                            >
                                <LogOut
                                    className={cn(
                                        "size-4",
                                        isLoggingOut && "animate-pulse",
                                    )}
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
