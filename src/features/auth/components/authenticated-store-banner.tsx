"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { ADMIN_NAV_ITEMS } from "@/layouts/admin/admin-sidebar";
import ContentContainer from "@/shared/components/content-container";
import ScrollAreaEdgeFade from "@/shared/components/scroll-area-edge-fade";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Loader2, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

export function AuthenticatedStoreBanner() {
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

    const isActive = (href: string, exact?: boolean) =>
        exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

    return (
        <div className="w-full border-b bg-secondary px-4 text-secondary-foreground">
            <ContentContainer className="flex min-h-11 items-center justify-between gap-3 py-1">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-secondary-foreground px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-secondary">
                        <ShieldCheck className="size-3.5" aria-hidden />
                        <span className="hidden md:block">Admin</span>
                    </span>
                    <ScrollAreaEdgeFade
                        wrapperClassName="min-w-0 flex-1"
                        fadeClassName="from-secondary"
                        hideScrollbar={false}
                        className="[scrollbar-width:thin] [scrollbar-color:transparent_transparent] hover:[scrollbar-color:var(--border)_transparent]"
                    >
                        <nav
                            aria-label="Admin quick navigation"
                            className="flex w-max shrink-0 items-center gap-1"
                        >
                            {ADMIN_NAV_ITEMS.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.href, item.exact);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        prefetch
                                        aria-current={
                                            active ? "page" : undefined
                                        }
                                        className={cn(
                                            "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            active
                                                ? "bg-secondary-foreground/10 font-semibold"
                                                : "text-secondary-foreground/75 hover:bg-secondary-foreground/10 hover:text-secondary-foreground",
                                        )}
                                    >
                                        <Icon
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </ScrollAreaEdgeFade>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
                        {user.name}
                    </span>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5 text-sm hover:bg-secondary-foreground/10"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                        aria-label="Log out"
                    >
                        {isLoggingOut ? (
                            <Loader2
                                className="size-3.5 animate-spin"
                                aria-hidden
                            />
                        ) : (
                            <LogOut className="size-3.5" aria-hidden />
                        )}
                        <span className="hidden sm:inline">
                            {isLoggingOut ? "Logging out..." : "Logout"}
                        </span>
                    </Button>
                </div>
            </ContentContainer>
        </div>
    );
}
