"use client";

import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
    { href: "/admin/inventory", label: "Stock", exact: true },
    { href: "/admin/inventory/movements", label: "Movements", exact: false },
];

export default function InventoryTabs() {
    const pathname = usePathname();

    return (
        <nav aria-label="Inventory sections" className="flex gap-2">
            {TABS.map((tab) => {
                const active = tab.exact
                    ? pathname === tab.href
                    : pathname.startsWith(tab.href);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            buttonVariants({
                                variant: active ? "default" : "outline",
                                size: "xl",
                            }),
                            "flex-1 shrink-0",
                        )}
                    >
                        {tab.label}
                    </Link>
                );
            })}
        </nav>
    );
}
