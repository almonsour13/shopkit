import { STORE_INFO } from "@/config/store-info";
import { ContentContainer } from "@/shared/components/content-container";
import { Image } from "@/shared/components/image";
import { Section } from "@/shared/components/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";

export const HERO_IMAGE = "/hero.png";

export default function Hero() {
    return (
        <Section
            aria-labelledby="hero-title"
            className="relative isolate overflow-hidden border-b bg-primary text-primary-foreground pt-0!"
        >
            <Image
                src={HERO_IMAGE}
                alt=""
                fill
                preload
                sizes="100vw"
                className="-z-20 object-cover"
            />
            {/* Keeps the text readable over any photo. */}
            <div
                className="absolute inset-0 -z-10 bg-linear-to-t from-primary via-primary/95 md:via-primary/80 to-primary/60 lg:to-primary/30 lg:bg-linear-to-r"
                aria-hidden="true"
            />
            <ContentContainer className="flex min-h-128 items-end py-12 md:py-16 lg:min-h-152 lg:items-center">
                <div className="flex w-full lg:max-w-2xl flex-col gap-8">
                    <div className="flex flex-col gap-4">
                        <h1
                            id="hero-title"
                            className="text-balance text-5xl font-bold leading-tight tracking-tight sm:text-6xl lg:text-7xl"
                        >
                            Everything you need, in one place.
                        </h1>
                        <p className="max-w-md text-pretty text-primary-foreground/80 md:text-lg">
                            {STORE_INFO.description}
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                            href="/products"
                            className={cn(
                                buttonVariants({
                                    size: "2xl",
                                    variant: "secondary",
                                }),
                                "group w-full sm:w-auto sm:px-8",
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
                                <MessageCircle className="size-4" aria-hidden />
                                Message us
                                <span className="sr-only">
                                    (opens in a new tab)
                                </span>
                            </a>
                        )}
                    </div>
                </div>
            </ContentContainer>
        </Section>
    );
}
