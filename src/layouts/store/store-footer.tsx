import ContentContainer from "@/shared/components/content-container";
import Logo from "@/shared/components/logo";
import { buttonVariants } from "@/shared/components/ui/button";
import { APP_CONFIG } from "@/shared/lib/app-config";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { STORE_INFO } from "@/shared/lib/store-info";
import { cn } from "@/shared/lib/utils";
import { ExternalLink, MapPin, MessageCircle } from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

const LINK =
    "inline-flex min-h-8 items-center gap-2 rounded-sm text-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60";

const HEADING =
    "text-xs font-semibold uppercase tracking-wider text-primary-foreground/60";

export function FacebookIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className={className}
            aria-hidden
        >
            <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" />
        </svg>
    );
}

async function CopyrightYear() {
    await io();
    return <>{new Date().getFullYear()}</>;
}

export default function StoreFooter() {
    const { address, facebookUrl, mapUrl } = STORE_INFO;

    return (
        <footer className="bg-primary px-4 text-primary-foreground">
            <ContentContainer className="grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12">
                {/* Brand */}
                <div className="flex max-w-sm flex-col gap-4">
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-3 rounded-sm text-2xl font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
                    >
                        <Logo className="w-12" aria-hidden />
                        {APP_CONFIG.name}
                    </Link>
                    <p className="text-sm leading-relaxed text-primary-foreground/75">
                        Quality fishing gear. Build your order, then message us
                        on Messenger to confirm payment and delivery.
                    </p>
                    {MESSENGER_URL && (
                        <a
                            href={MESSENGER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                                buttonVariants({
                                    size: "lg",
                                    variant: "secondary",
                                }),
                                "mt-1 w-fit",
                            )}
                        >
                            <MessageCircle className="size-4" aria-hidden />
                            Message us
                            <span className="sr-only">
                                (opens in a new tab)
                            </span>
                        </a>
                    )}
                </div>

                {/* Shop */}
                <nav aria-label="Footer" className="flex flex-col gap-3">
                    <h2 className={HEADING}>Shop</h2>
                    <ul className="flex flex-col">
                        <li>
                            <Link href="/products" className={LINK}>
                                All products
                            </Link>
                        </li>
                        <li>
                            <Link href="/#categories" className={LINK}>
                                Categories
                            </Link>
                        </li>
                        <li>
                            <Link href="/#how-to-order" className={LINK}>
                                How to order
                            </Link>
                        </li>
                    </ul>
                </nav>

                {/* Follow */}
                <div className="flex flex-col gap-3">
                    <h2 className={HEADING}>Follow us</h2>
                    <a
                        href={facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(LINK, "w-fit")}
                    >
                        <FacebookIcon className="size-4" />
                        Facebook page
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </div>

                {/* Visit */}
                <div className="flex flex-col gap-3">
                    <h2 className={HEADING}>Visit us</h2>
                    <address className="flex gap-2 text-sm not-italic leading-relaxed text-primary-foreground/80">
                        <MapPin
                            className="mt-0.5 size-4 shrink-0"
                            aria-hidden
                        />
                        <span>
                            {address.line1}
                            <br />
                            {address.line2}
                        </span>
                    </address>
                    <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(LINK, "w-fit")}
                    >
                        Get directions
                        <ExternalLink className="size-3.5" aria-hidden />
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </div>
            </ContentContainer>

            {/* Legal */}
            <div className="border-t border-primary-foreground/20">
                <ContentContainer className="flex flex-col gap-1 py-5 text-xs text-primary-foreground/70 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy;{" "}
                        <Suspense fallback="2026">
                            <CopyrightYear />
                        </Suspense>{" "}
                        {APP_CONFIG.name}. All rights reserved.
                    </p>
                    <p>No account or online payment needed.</p>
                </ContentContainer>
            </div>
        </footer>
    );
}
