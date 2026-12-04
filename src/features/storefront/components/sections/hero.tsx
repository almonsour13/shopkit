import ContentContainer from "@/shared/components/content-container";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function Hero() {
    return (
        <section
            aria-labelledby="hero-title"
            className="border-b bg-primary px-4 text-primary-foreground"
        >
            <ContentContainer className="py-16 md:py-24 lg:py-28">
                <div className="flex max-w-3xl flex-col gap-8 md:gap-10">
                    {/* Message: brand, then headline, then one supporting line */}
                    <div className="flex flex-col gap-4">
                        <p className="text-sm font-medium uppercase tracking-widest text-primary-foreground/70">
                            Ethan Fishing
                        </p>
                        <h1
                            id="hero-title"
                            className="text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl"
                        >
                            Gear up for your next catch.
                        </h1>
                        <p className="max-w-xl text-lg text-primary-foreground/80 md:text-xl">
                            Rods, reels, lures and everything in between. Build
                            your order, then send it to us on Messenger.
                        </p>
                    </div>

                    {/* Action: one primary, one secondary, reassurance underneath */}
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/products"
                                className={cn(
                                    buttonVariants({
                                        size: "2xl",
                                        variant: "secondary",
                                    }),
                                    "group w-full sm:w-auto",
                                )}
                            >
                                Shop products
                                <ArrowRight
                                    className="size-4 transition-transform group-hover:translate-x-0.5"
                                    aria-hidden
                                />
                            </Link>

                            {MESSENGER_URL && (
                                <a
                                    href={MESSENGER_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={cn(
                                        buttonVariants({
                                            size: "2xl",
                                            variant: "outline",
                                        }),
                                        "w-full border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto",
                                    )}
                                >
                                    <MessageCircle
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Message us
                                    <span className="sr-only">
                                        (opens in a new tab)
                                    </span>
                                </a>
                            )}
                        </div>

                        <p className="text-sm text-primary-foreground/70">
                            No account or online payment needed.
                        </p>
                    </div>
                </div>
            </ContentContainer>
        </section>
    );
}
