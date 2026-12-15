"use client";

import { cn } from "@/shared/lib/utils";
import { TextAlignJustify } from "lucide-react";
import { useEffect, type ReactNode } from "react";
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
    const { openSidebar } = useAdminSidebar();
    useEffect(() => {
        if (title) {
            document.title = title;
        }
    }, [title]);

    return (
        <div
            className={cn(
                "staicky top-0 z-10 h-16 w-full px-4 flex items-center border-ba gap-2 bg-sidebar",
                className,
            )}
        >
            {!hideMenu && (
                <button
                    type="button"
                    className="cursor-pointer block md:hidden"
                    onClick={openSidebar}
                    aria-label="Open admin menu"
                >
                    <TextAlignJustify size={24} />
                </button>
            )}
            {children}
        </div>
    );
}
