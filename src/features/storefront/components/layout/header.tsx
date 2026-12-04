"use client";

import Logo from "@/shared/components/logo";
import { useOrderSummary } from "@/features/orders/hooks/use-order-summary";
import { cn } from "@/shared/lib/utils";
import { Home, Menu, Package, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ContentContainer from "@/shared/components/content-container";
import { OrderSheet } from "@/features/orders/components/order-sheet";

import { useState } from "react";

const NAV = [
    { href: "/", label: "Home", icon: Home },
    { href: "/products", label: "Products", icon: Package },
];

export default function Header() {
    const pathname = usePathname();
    const { itemCount } = useOrderSummary();

    const [menuOpen, setMenuOpen] = useState(false);

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    return (
        <header className="px-4 sticky w-full top-0 z-40 h-20 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/85">
            <ContentContainer className="relative flex h-full items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        className="rounded-md ransition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        onClick={() => {
                            setMenuOpen(!menuOpen);
                        }}
                    >
                        {menuOpen ? (
                            <X className="size-7" aria-hidden />
                        ) : (
                            <Menu className="size-7" aria-hidden />
                        )}
                    </button>
                    <Link
                        href="/"
                        className="hidden md:flex items-center gap-2 text-xl font-semibold"
                    >
                        <Logo className="w-12" />
                        <span className="">Ethan Fishing</span>
                    </Link>
                </div>

                <Link
                    href="/"
                    className="flex md:hidden items-center gap-2 text-xl font-semibold"
                >
                    <Logo className="w-14" />
                </Link>
                <div className="flex gap-8">
                    <nav
                        className="hidden items-center justify-center gap-8 md:flex"
                        aria-label="Main"
                    >
                        {NAV.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                aria-current={
                                    isActive(link.href) ? "location" : undefined
                                }
                                className={cn(
                                    "relative hover:text-primary",

                                    isActive(link.href) &&
                                        "font-medium text-primary",
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                    <OrderSheet
                        trigger={
                            <span className="relative block rounded-md p-1 transition-colors hover:bg-muted">
                                <ShoppingCart className="size-7" aria-hidden />
                                {itemCount > 0 && (
                                    <span
                                        aria-hidden
                                        className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-primary-foreground motion-safe:animate-wiggle"
                                    >
                                        {itemCount}
                                    </span>
                                )}
                            </span>
                        }
                    />
                </div>
                {menuOpen && (
                    <div className="absolute top-20 flex w-56 flex-col gap-1 rounded border bg-background p-2 shadow-lg md:hidden">
                        {NAV.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className={cn(
                                    "rounded px-4 py-2 hover:bg-muted",
                                    isActive(link.href) &&
                                        "bg-muted text-primary",
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>
                )}
            </ContentContainer>
        </header>
    );
}
