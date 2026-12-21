"use client";

import { APP_CONFIG } from "@/config/app-config";
import { useAdminSidebar } from "@/features/admin/components/admin-sidebar-provider";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { PanelLeftOpen, TextAlignJustify } from "lucide-react";
import { useEffect, type ReactNode } from "react";

type AdminPageHeaderProps = {
    title?: string;
    children: ReactNode;
    className?: string;
    hideMenu?: boolean;
};

export default function AdminPageHeader({
    title,
    children,
    className,
    hideMenu = false,
}: AdminPageHeaderProps) {
    const { openSidebar, isOpen, expandSidebar, isCollapsed } =
        useAdminSidebar();

    useEffect(() => {
        if (title) {
            // same "Page | Store" format the server renders, so the tab title
            // doesn't lose the store name after the page loads
            document.title = `${title} | ${APP_CONFIG.name}`;
        }
    }, [title]);

    return (
        <header
            className={cn(
                "sticky top-0 z-10 h-16 w-full border-b bg-sidebar px-2 pl-0 md:px-4",
                className,
            )}
        >
            <div className="mx-auto flex h-full w-full max-w-9xl items-center md:gap-2">
                {(!hideMenu || isCollapsed) && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={cn(
                            "shrink-0",
                            hideMenu
                                ? "hidden md:inline-flex"
                                : !isCollapsed && "md:hidden",
                        )}
                        onClick={() => {
                            openSidebar();
                            expandSidebar();
                        }}
                        aria-label="Open admin menu"
                        aria-expanded={isOpen}
                        aria-controls="admin-sidebar"
                    >
                        <TextAlignJustify
                            className="size-6 md:hidden"
                            aria-hidden
                        />
                        <PanelLeftOpen
                            className="hidden size-5 md:block"
                            aria-hidden
                        />
                    </Button>
                )}
                <div className="pl-2 md:pl-0 flex min-w-0 flex-1 items-center gap-2 [&_h1]:min-w-0 [&_h1]:truncate [&_h1]:text-balance [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:tracking-tight md:[&_h1]:text-lg">
                    {children}
                </div>
            </div>
        </header>
    );
}
