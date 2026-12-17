"use client";

import { APP_CONFIG } from "@/config/app-config";
import { AdminPwaInstallButton, useAdminSidebar } from "@/features/admin";
import { useAuth } from "@/features/auth";
import { Logo } from "@/shared/components/logo";
import { ModeToggle } from "@/shared/components/mode-toggle";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
    ADMIN_NAV_ITEMS,
    type AdminNavItem,
} from "@/shared/lib/admin-navigation";
import { cn } from "@/shared/lib/utils";
import { LogOut, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useTransition } from "react";
import { toast } from "sonner";

const isNavigationItemActive = (
    pathname: string,
    { href, exact }: AdminNavItem,
) =>
    exact
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

export default function AdminSidebar() {
    const { isOpen, closeSidebar } = useAdminSidebar();
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();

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
                    "fixed inset-y-0 left-0 z-50 h-svh w-72 shrink-0 border-r bg-sidebar transition-[translate,visibility] duration-300 md:visible md:static md:translate-x-0",
                    isOpen
                        ? "visible translate-x-0"
                        : "invisible -translate-x-full",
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
                    </div>
                    <ScrollArea className="min-h-0">
                        <nav
                            aria-label="Admin"
                            className="flex flex-1 flex-col gap-1 p-3"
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
                                        aria-current={
                                            active ? "page" : undefined
                                        }
                                        onClick={closeSidebar}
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
                                    </Link>
                                );
                            })}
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
                                        aria-current={
                                            active ? "page" : undefined
                                        }
                                        onClick={closeSidebar}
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
                                    </Link>
                                );
                            })}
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
                                    size: "2xl",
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
