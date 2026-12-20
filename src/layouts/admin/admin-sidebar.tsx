"use client";

import { APP_CONFIG } from "@/config/app-config";
import { AdminPwaInstallButton, useAdminSidebar } from "@/features/admin";
import { useAdminOrderSummary } from "@/features/admin/orders/hooks/use-admin-order-summary";
import { useAuth } from "@/features/auth";
import { Logo } from "@/shared/components/logo";
import { ModeToggle } from "@/shared/components/mode-toggle";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
    getAccessibleAdminNavGroups,
    isAdminNavItemActive,
    type AdminNavItem,
} from "@/shared/lib/admin-navigation";
import { cn } from "@/shared/lib/utils";
import { LogOut, PanelLeftClose, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useTransition } from "react";
import { toast } from "sonner";

// Orders waiting for review, so new work is visible from every admin page.
// It refreshes every minute and right after an order is approved or rejected.
function NavBadge({
    badge,
    active,
}: {
    badge: NonNullable<AdminNavItem["badge"]>;
    active: boolean;
}) {
    const { data } = useAdminOrderSummary({ pollMs: 60_000 });
    const count = badge === "pendingOrders" ? (data?.PENDING ?? 0) : 0;
    if (count < 1) return null;

    return (
        <span
            className={cn(
                "ml-auto inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-semibold tabular-nums",
                active
                    ? "bg-primary-foreground text-primary"
                    : "bg-primary text-primary-foreground",
            )}
        >
            <span aria-hidden="true">{count > 99 ? "99+" : count}</span>
            <span className="sr-only">
                {count} {count === 1 ? "order" : "orders"} waiting for review
            </span>
        </span>
    );
}

export default function AdminSidebar() {
    const { isOpen, closeSidebar, isCollapsed, collapseSidebar } =
        useAdminSidebar();
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();
    const navGroups = getAccessibleAdminNavGroups(user?.permissions);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeSidebar();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, closeSidebar]);

    return (
        <>
            {isOpen && (
                <div
                    onClick={closeSidebar}
                    aria-hidden="true"
                    className="fixed inset-0 z-40 bg-foreground/10 md:hidden"
                />
            )}
            <aside
                id="admin-sidebar"
                className={cn(
                    "fixed inset-y-0 left-0 z-50 h-svh w-72 shrink-0 border-r bg-sidebar transition-[translate,visibility,margin-left] duration-300 md:static md:translate-x-0",
                    isOpen
                        ? "visible translate-x-0"
                        : "invisible -translate-x-full",
                    isCollapsed
                        ? "md:invisible md:-ml-72"
                        : "md:visible md:ml-0",
                )}
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                        <Logo className="w-10" />
                        <div className="min-w-0 flex-1 leading-tight">
                            <p className="truncate text-base font-semibold tracking-tight">
                                {APP_CONFIG.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Admin
                            </p>
                        </div>
                        <ModeToggle />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-lg"
                            className="hidden shrink-0 md:inline-flex"
                            onClick={collapseSidebar}
                            aria-label="Hide admin sidebar"
                            title="Hide sidebar"
                        >
                            <PanelLeftClose
                                className="size-5"
                                aria-hidden="true"
                            />
                        </Button>
                    </div>
                    <ScrollArea className="flex-1 min-h-0">
                        <nav
                            aria-label="Admin"
                            className="flex flex-1 flex-col gap-4 p-3"
                        >
                            {navGroups.map((group) => (
                                <div
                                    key={group.label}
                                    role="group"
                                    aria-label={group.label}
                                    className="flex flex-col gap-1"
                                >
                                    <p
                                        aria-hidden="true"
                                        className="px-3 pb-1 text-xs font-medium text-muted-foreground"
                                    >
                                        {group.label}
                                    </p>
                                    {group.items.map((item) => {
                                        const active = isAdminNavItemActive(
                                            pathname,
                                            item,
                                        );

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                prefetch={true}
                                                aria-current={
                                                    active ? "page" : undefined
                                                }
                                                onClick={() => {
                                                    closeSidebar();
                                                    if (
                                                        item.collapsesSidebar
                                                    ) {
                                                        collapseSidebar();
                                                    }
                                                }}
                                                className={cn(
                                                    buttonVariants({
                                                        variant: active
                                                            ? "default"
                                                            : "ghost",
                                                        size: "xl",
                                                    }),
                                                    "w-full justify-start gap-4 px-3",
                                                )}
                                            >
                                                <item.icon
                                                    className="size-5 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                {item.label}
                                                {item.badge && (
                                                    <NavBadge
                                                        badge={item.badge}
                                                        active={active}
                                                    />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            ))}
                        </nav>
                    </ScrollArea>

                    <div className="flex flex-col gap-1 p-3 border-t">
                        <AdminPwaInstallButton />
                        <Link
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                                buttonVariants({
                                    variant: "ghost",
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
                    </div>
                    <div className="flex h-16 shrink-0 items-center gap-4 border-t px-4">
                        {user && (
                            <>
                                <span
                                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold uppercase text-primary-foreground"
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
                            size="icon-lg"
                            className={cn("shrink-0", !user && "ml-auto")}
                            disabled={isLoggingOut}
                            aria-label={
                                isLoggingOut ? "Logging out" : "Log out"
                            }
                            title="Log out"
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
            </aside>
        </>
    );
}
