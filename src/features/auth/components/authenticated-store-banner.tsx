"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { NAV } from "@/layouts/admin/admin-side-bar";
import ContentContainer from "@/shared/components/content-container";
import { Button } from "@/shared/components/ui/button";
import { ScrollArea, ScrollBar } from "@/shared/components/ui/scroll-area";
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

    return (
        <div className="w-full border-b bg-secondary px-4">
            <ContentContainer className="flex min-h-11 items-center justify-between gap-3 py-1">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
                        <ShieldCheck className="size-4" aria-hidden />
                        Admin
                    </span>
                    <span className="h-4 w-px shrink-0 bg-border" aria-hidden />
                    <ScrollArea className="min-w-0 flex-1">
                        <nav
                            aria-label="Admin quick navigation"
                            className="flex w-max items-center gap-1"
                        >
                            {NAV.map((item) => {
                                // const active = isNavActive(pathname, item);
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        prefetch
                                        // aria-current={active ? "page" : undefined}
                                        className={cn(
                                            "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors",
                                            // active
                                            //     ? "bg-background font-medium text-foreground shadow-sm"
                                            //     : "text-muted-foreground hover:text-foreground",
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
                        <ScrollBar orientation="horizontal" className="h-1.5" />
                    </ScrollArea>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden text-sm text-muted-foreground sm:inline">
                        {user.name}
                    </span>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1.5 px-2 text-sm"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                    >
                        {isLoggingOut ? (
                            <Loader2
                                className="size-3.5 animate-spin"
                                aria-hidden
                            />
                        ) : (
                            <LogOut className="size-3.5" aria-hidden />
                        )}
                        {isLoggingOut ? "Logging out..." : "Logout"}
                    </Button>
                </div>
            </ContentContainer>
        </div>
    );
}
