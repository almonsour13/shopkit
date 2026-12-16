import { APP_CONFIG } from "@/config/app-config";
import { ContentContainer } from "@/shared/components/content-container";
import { Image } from "@/shared/components/image";
import { Section } from "@/shared/components/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { cn } from "@/shared/lib/utils";
import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";

const HERO_IMAGE = "/hero.png";

export default function Hero() {
    return (
        <Section
            id="hero-title"
            aria-labelledby="hero-title"
            className="border-b bg-primary text-primary-foreground pt-0!"
        >
            <ContentContainer className="grid items-center gap-8 py-12 md:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col gap-4">
                        <p className="text-sm font-medium uppercase tracking-widest text-secondary">
                            {APP_CONFIG.name}
                        </p>
                        <h1 className="text-6xl md:text-7xl lg:text-8xl text-balance font-bold leading-none tracking-tight">
                            Lorem ipsum dolor sit amet.
                        </h1>
                        <p className="max-w-md text-pretty text-primary-foreground/80 md:text-lg">
                            Consectetur adipiscing elit, sed do eiusmod tempor
                            incididunt ut labore et dolore magna aliqua.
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

                <div className="relative aspect-square w-full overflow-hidden rounded-md bg-primary-foreground/10">
                    <Image
                        src={HERO_IMAGE}
                        alt=""
                        fill
                        preload
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover"
                    />
                </div>
            </ContentContainer>
        </Section>
    );
}
