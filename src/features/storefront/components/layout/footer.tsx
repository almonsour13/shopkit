import ContentContainer from "@/shared/components/content-container";
import Logo from "@/shared/components/logo";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { STORE_INFO } from "@/shared/lib/store-info";
import { cn } from "@/shared/lib/utils";
import { MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";

const LINK =
    "inline-flex min-h-8 items-center gap-2 rounded-sm text-primary-foreground/80 transition-colors hover:text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60";

const HEADING =
    "text-xs font-semibold uppercase tracking-wider text-primary-foreground/60";

function FacebookIcon({ className }: { className?: string }) {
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

export default function Footer() {
    const { address, facebookUrl, mapUrl } = STORE_INFO;

    return (
        <footer className="bg-primary px-4 text-primary-foreground">
            <ContentContainer className="flex flex-col gap-10 py-12 lg:flex-row lg:justify-between">
                {/* 1. Brand: the strongest element */}
                <div className="flex max-w-sm flex-col gap-3">
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-2 rounded-sm text-xl font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
                    >
                        <Logo className="w-12" aria-hidden />
                        Ethan Fishing
                    </Link>
                    <p className="text-sm leading-relaxed text-primary-foreground/80">
                        Quality fishing gear. Build your order, then message us
                        on Messenger to confirm payment and delivery.
                    </p>
                </div>

                {/* 2. Link columns: small labels, plain links */}
                <div className="grid grid-cols-2 gap-8 md:grid-cols-3 md:gap-12">
                    <nav aria-label="Footer" className="flex flex-col gap-2">
                        <h2 className={HEADING}>Shop</h2>
                        <ul className="flex flex-col text-sm">
                            <li>
                                <Link href="/products" className={LINK}>
                                    All products
                                </Link>
                            </li>
                        </ul>
                    </nav>

                    {/* Contact: Messenger is the one button, Facebook is a quiet link */}
                    <div className="flex flex-col gap-2">
                        <h2 className={HEADING}>Contact</h2>
                        {MESSENGER_URL && (
                            <a
                                href={MESSENGER_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                    buttonVariants({
                                        size: "lg",
                                        variant: "outline",
                                    }),
                                    "mt-1 w-fit border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground",
                                )}
                            >
                                <MessageCircle className="size-4" aria-hidden />
                                Message us
                                <span className="sr-only">
                                    (opens in a new tab)
                                </span>
                            </a>
                        )}
                        <a
                            href={facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(LINK, "w-fit text-sm")}
                        >
                            <FacebookIcon className="size-4" />
                            Facebook page
                            <span className="sr-only">
                                (opens in a new tab)
                            </span>
                        </a>
                    </div>

                    {/* Visit us: address first, directions as a quiet link */}
                    <div className="col-span-2 flex flex-col gap-2 md:col-span-1">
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
                            className={cn(LINK, "w-fit text-sm underline")}
                        >
                            Get directions
                            <span className="sr-only">
                                (opens in a new tab)
                            </span>
                        </a>
                    </div>
                </div>
            </ContentContainer>

            {/* 3. Legal: smallest and quietest */}
            <div className="border-t border-primary-foreground/20">
                <ContentContainer className="py-4 text-xs text-primary-foreground/75">
                    &copy; {new Date().getFullYear()} Ethan Fishing. All rights
                    reserved.
                </ContentContainer>
            </div>
        </footer>
    );
}
