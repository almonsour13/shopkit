"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { ContentContainer } from "@/shared/components/content-container";
import { ScrollAreaEdgeFade } from "@/shared/components/scroll-area-edge-fade";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import {
    STORE_BANNER_NAV_ITEMS,
    canAccessAdminNavItem,
    isAdminNavItemActive,
} from "@/shared/lib/admin-navigation";
import { cn } from "@/shared/lib/utils";
import { Loader2, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

export default function AuthenticatedStoreBanner() {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();

    if (!user) return null;

    const handleLogout = () =>
        startTransition(async () => {
            try {
                await logout();
            } catch {
                toast.error("Couldn't log out. Please try again.");
            }
        });

    const logoutLabel = isLoggingOut ? "Logging out..." : "Log out";
    const LogoutIcon = isLoggingOut ? Loader2 : LogOut;

    return (
        <div className="w-full border-b bg-secondary px-4 text-secondary-foreground">
            <ContentContainer className="flex min-h-12 items-center gap-3 py-1.5">
                <span className="flex shrink-0 items-center gap-1.5 border-r border-secondary-foreground/20 pr-3 text-sm font-semibold">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    <span className="sr-only md:not-sr-only">Admin</span>
                </span>

                <ScrollAreaEdgeFade
                    wrapperClassName="min-w-0 flex-1"
                    fadeClassName="from-secondary"
                    contentClassName="gap-2"
                >
                    <nav
                        aria-label="Admin quick navigation"
                        className="flex w-max shrink-0 items-center gap-1"
                    >
                        {STORE_BANNER_NAV_ITEMS.filter((item) =>
                            canAccessAdminNavItem(item, user.permissions),
                        ).map((item) => {
                            const active = isAdminNavItemActive(
                                pathname,
                                item,
                            );

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    prefetch
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        buttonVariants({
                                            variant: "ghost",
                                            size: "sm",
                                        }),
                                        "h-8 gap-1.5 px-2.5 text-sm hover:bg-secondary-foreground/10",
                                        active &&
                                            "bg-background font-semibold shadow-xs",
                                    )}
                                >
                                    <item.icon
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </ScrollAreaEdgeFade>

                <div className="flex shrink-0 items-center gap-2 border-l border-secondary-foreground/20 pl-3">
                    <span className="hidden max-w-32 truncate text-sm lg:inline">
                        {user.name}
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5 text-sm hover:bg-secondary-foreground/10"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                        aria-label={logoutLabel}
                    >
                        <LogoutIcon
                            className={cn(
                                "size-3.5",
                                isLoggingOut && "animate-spin",
                            )}
                            aria-hidden="true"
                        />
                        <span className="hidden sm:inline">{logoutLabel}</span>
                    </Button>
                </div>
            </ContentContainer>
        </div>
    );
}
