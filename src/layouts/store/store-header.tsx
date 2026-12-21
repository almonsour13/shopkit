"use client";

import { APP_CONFIG } from "@/config/app-config";
import OrderSheet from "@/features/order/components/order-sheet";
import { useOrderSummary } from "@/features/order/hooks/use-order-summary";
import { useSyncOrderAcrossTabs } from "@/features/order/hooks/use-sync-order-across-tabs";
import { ContentContainer } from "@/shared/components/content-container";
import { Logo } from "@/shared/components/logo";
import { cn } from "@/shared/lib/utils";
import { Home, Menu, Package, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const STORE_NAV_ITEMS = [
    { href: "/", label: "Home", icon: Home },
    { href: "/products", label: "Products", icon: Package },
];

export default function StoreHeader() {
    const pathname = usePathname();
    const { itemCount } = useOrderSummary();
    useSyncOrderAcrossTabs();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const mobileMenuRef = useRef<HTMLElement>(null);

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    // close the mobile menu with Escape
    useEffect(() => {
        if (!menuOpen) return;
        // Focus the revealed menu so keyboard users land on its first link.
        mobileMenuRef.current?.querySelector<HTMLElement>("a")?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
                // Return focus to the toggle after the menu closes.
                menuButtonRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    return (
        <header className="sticky top-0 px-2 sm:px-4 z-40 h-16 w-full border-b bg-background/85 backdrop-blur md:h-20">
            <ContentContainer className="relative grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4 md:flex md:justify-between">
                {/* left: menu button (mobile) / brand (desktop) */}
                <div className="flex items-center">
                    <button
                        type="button"
                        className="-ml-2 inline-flex size-10 items-center justify-center rounded-md transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                        ref={menuButtonRef}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setMenuOpen((v) => !v)}
                    >
                        {menuOpen ? (
                            <X className="size-6" aria-hidden />
                        ) : (
                            <Menu className="size-6" aria-hidden />
                        )}
                    </button>
                    <Link
                        href="/"
                        className="hidden items-center gap-2 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex"
                    >
                        <Logo className="w-12" />
                        <span>{APP_CONFIG.name}</span>
                    </Link>
                </div>

                {/* center: logo (mobile) */}
                <Link
                    href="/"
                    aria-label={APP_CONFIG.name}
                    onClick={() => setMenuOpen(false)}
                    className="flex justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
                >
                    <Logo className="w-12" />
                </Link>

                {/* right: nav + cart */}
                <div className="flex h-full items-center justify-end gap-6">
                    <nav
                        className="hidden h-full items-center gap-1 md:flex"
                        aria-label="Main"
                    >
                        {STORE_NAV_ITEMS.map((link) => {
                            const active = isActive(link.href);
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        "relative flex h-full items-center px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                                        active
                                            ? "text-primary"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {link.label}
                                    {active && (
                                        <span
                                            className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                                            aria-hidden
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <span
                        className="hidden h-6 w-px bg-border md:block"
                        aria-hidden
                    />

                    <OrderSheet
                        trigger={
                            <span className="relative flex size-10 items-center justify-center rounded-md transition-colors hover:bg-muted">
                                <ShoppingCart className="size-6" aria-hidden />
                                {itemCount > 0 && (
                                    <span
                                        aria-hidden
                                        className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold tabular-nums text-primary-foreground motion-safe:animate-wiggle"
                                    >
                                        {itemCount > 99 ? "99+" : itemCount}
                                    </span>
                                )}
                            </span>
                        }
                    />
                </div>
            </ContentContainer>

            {/* mobile menu */}
            {menuOpen && (
                <>
                    <button
                        type="button"
                        aria-label="Close menu"
                        tabIndex={-1}
                        className="absolute inset-x-0 top-full z-30 h-dvh bg-foreground/20 md:hidden"
                        onClick={() => setMenuOpen(false)}
                    />
                    <nav
                        id="mobile-menu"
                        ref={mobileMenuRef}
                        aria-label="Main"
                        className="absolute inset-x-0 top-full z-40 border-b bg-background shadow-lg md:hidden"
                    >
                        <ul className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-2 sm:px-4 py-2">
                            {STORE_NAV_ITEMS.map(
                                ({ href, label, icon: Icon }) => {
                                    const active = isActive(href);
                                    return (
                                        <li key={href}>
                                            <Link
                                                href={href}
                                                aria-current={
                                                    active ? "page" : undefined
                                                }
                                                onClick={() =>
                                                    setMenuOpen(false)
                                                }
                                                className={cn(
                                                    "flex h-12 items-center gap-3 rounded-md px-4 text-base transition-colors",
                                                    active
                                                        ? "bg-primary/10 font-semibold text-primary"
                                                        : "hover:bg-muted",
                                                )}
                                            >
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden
                                                />
                                                {label}
                                            </Link>
                                        </li>
                                    );
                                },
                            )}
                        </ul>
                    </nav>
                </>
            )}
        </header>
    );
}
