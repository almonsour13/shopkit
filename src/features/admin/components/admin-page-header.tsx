"use client";

import { APP_CONFIG } from "@/config/app-config";
import { useAdminSidebar } from "@/features/admin/components/admin-sidebar-provider";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { PanelLeftClose, PanelLeftOpen, TextAlignJustify } from "lucide-react";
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
    const { openSidebar, isCollapsed, expandSidebar, collapseSidebar } =
        useAdminSidebar();

    useEffect(() => {
        if (title) {
            document.title = `${title} | ${APP_CONFIG.name}`;
        }
    }, [title]);

    const handleSidebarToggle = () => {
        if (isCollapsed) {
            openSidebar();
            expandSidebar();
        } else {
            collapseSidebar();
        }
    };

    return (
        <header
            className={cn(
                "sticky top-0 z-10 h-16 w-full border-b bg-sidebar px-2 pl-0 md:px-4",
                className,
            )}
        >
            <div className="mx-auto flex h-full w-full max-w-9xl items-center md:gap-2">
                {!hideMenu && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={handleSidebarToggle}
                        aria-label={
                            isCollapsed ? "Expand sidebar" : "Collapse sidebar"
                        }
                        aria-expanded={!isCollapsed}
                        aria-controls="admin-sidebar"
                    >
                        <TextAlignJustify
                            className="size-6 md:hidden"
                            aria-hidden="true"
                        />

                        {isCollapsed ? (
                            <PanelLeftOpen
                                className="hidden size-5 md:block"
                                aria-hidden="true"
                            />
                        ) : (
                            <PanelLeftClose
                                className="hidden size-5 md:block"
                                aria-hidden="true"
                            />
                        )}
                    </Button>
                )}

                <div
                    className={cn(
                        "flex min-w-0 flex-1 items-center gap-2 pl-2 md:pl-0",
                        "[&_h1]:min-w-0 [&_h1]:truncate [&_h1]:text-balance",
                        "[&_h1]:text-xl [&_h1]:font-semibold [&_h1]:tracking-tight",
                        "md:[&_h1]:text-lg",
                    )}
                >
                    {children}
                </div>
            </div>
        </header>
    );
}
