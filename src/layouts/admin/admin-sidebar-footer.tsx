"use client";

import { AdminPwaInstallButton } from "@/features/admin";
import { useAuth } from "@/features/auth";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { usePersistedFlag } from "@/shared/hooks/use-persisted-flag";
import { getInitials } from "@/shared/lib/initials";
import { cn } from "@/shared/lib/utils";
import { ChevronUp, ExternalLink, LogOut, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

const ACCOUNT_HREF = "/admin/account";
const SHORTCUTS_ID = "admin-sidebar-shortcuts";
const STORAGE_KEY = "admin-sidebar-footer-open";

// Open by default on a computer, closed on a phone where height is scarce.
// The choice is remembered once the person toggles it.
const defaultOpen = () => window.matchMedia("(min-width: 768px)").matches;

type AdminSidebarFooterProps = {
    /** Closes the sidebar on small screens after following a link. */
    onNavigate: () => void;
};

// New: the footer is its own component. Before, the sidebar file held the
// install button, the store link, the account block and the logout logic.
export default function AdminSidebarFooter({
    onNavigate,
}: AdminSidebarFooterProps) {
    const [open, setOpen] = usePersistedFlag(STORAGE_KEY, defaultOpen);

    return (
        // pb keeps the footer clear of the phone's home bar
        <div className="flex shrink-0 flex-col border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {/* New: the shortcuts fold away so the footer is one row tall.
                inert keeps the hidden links out of the tab order and away from screen readers. */}
            <div
                id={SHORTCUTS_ID}
                inert={!open}
                className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
                    open
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                )}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="flex flex-col gap-1 pb-3">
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
                            {/* opens in a new tab, so say so */}
                            <ExternalLink
                                className="ml-auto size-3.5 shrink-0 opacity-60"
                                aria-hidden="true"
                            />
                            <span className="sr-only">
                                (opens in a new tab)
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
            <SidebarUser
                onNavigate={onNavigate}
                shortcutsOpen={open}
                onToggleShortcuts={() => setOpen(!open)}
            />
        </div>
    );
}

type SidebarUserProps = AdminSidebarFooterProps & {
    shortcutsOpen: boolean;
    onToggleShortcuts: () => void;
};

function SidebarUser({
    onNavigate,
    shortcutsOpen,
    onToggleShortcuts,
}: SidebarUserProps) {
    const { user, status, logout } = useAuth();
    const pathname = usePathname();
    const [isLoggingOut, startTransition] = useTransition();
    const onAccountPage =
        pathname === ACCOUNT_HREF || pathname.startsWith(`${ACCOUNT_HREF}/`);

    const signOut = () => {
        startTransition(async () => {
            try {
                await logout();
            } catch {
                toast.error("Couldn't log out. Please try again.");
            }
        });
    };

    // Same size as the real card, so the sidebar doesn't jump when the user loads.
    if (!user && status === "loading") {
        return (
            <div
                className="flex items-center gap-3 rounded-lg border p-3"
                aria-hidden="true"
            >
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3 w-16" />
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1 rounded-lg border bg-sidebar-accent/40 p-1.5">
            {user ? (
                <Link
                    href={ACCOUNT_HREF}
                    onClick={onNavigate}
                    aria-current={onAccountPage ? "page" : undefined}
                    title="Account settings"
                    className={cn(
                        "flex min-w-0 flex-1 items-center gap-3 rounded-md p-1.5 transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        onAccountPage && "bg-sidebar-accent",
                    )}
                >
                    <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                        aria-hidden="true"
                    >
                        {getInitials(user.name || user.username)}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                        <span className="block truncate text-sm font-medium">
                            {user.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                            @{user.username}
                        </span>
                    </span>
                </Link>
            ) : (
                <span className="flex-1 px-2 text-sm text-muted-foreground">
                    Account unavailable
                </span>
            )}
            {/* New: folds the Install app and View store shortcuts above */}
            <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="shrink-0 text-muted-foreground"
                aria-expanded={shortcutsOpen}
                aria-controls={SHORTCUTS_ID}
                aria-label={shortcutsOpen ? "Hide shortcuts" : "Show shortcuts"}
                title={shortcutsOpen ? "Hide shortcuts" : "Show shortcuts"}
                onClick={onToggleShortcuts}
            >
                <ChevronUp
                    className={cn(
                        "size-4 transition-transform motion-reduce:transition-none",
                        shortcutsOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                disabled={isLoggingOut}
                aria-label={isLoggingOut ? "Logging out" : "Log out"}
                title="Log out"
                onClick={signOut}
            >
                <LogOut
                    className={cn("size-4", isLoggingOut && "animate-pulse")}
                    aria-hidden="true"
                />
            </Button>
        </div>
    );
}
