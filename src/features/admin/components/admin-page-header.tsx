"use client";

import { useEffect, type ReactNode } from "react";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { TextAlignJustify } from "lucide-react";
import { useAdminSidebar } from "@/features/admin/components/admin-sidebar-provider";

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
    const { openSidebar, isOpen } = useAdminSidebar();

    useEffect(() => {
        if (title) {
            document.title = title;
        }
    }, [title]);

    return (
        <header
            className={cn(
                "sticky top-0 z-10 h-16 w-full border-b bg-sidebar",
                className,
            )}
        >
            <div className="mx-auto flex h-full w-full max-w-7xl items-center gap-3 px-4">
                {!hideMenu && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 md:hidden"
                        onClick={openSidebar}
                        aria-label="Open admin menu"
                        aria-expanded={isOpen}
                        aria-controls="admin-sidebar"
                    >
                        <TextAlignJustify className="size-6" aria-hidden />
                    </Button>
                )}
                <div className="flex min-w-0 flex-1 items-center gap-3 [&_h1]:min-w-0 [&_h1]:truncate [&_h1]:text-balance [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:tracking-tight md:[&_h1]:text-2xl">
                    {children}
                </div>
            </div>
        </header>
    );
}
