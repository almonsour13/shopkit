// contact-cta.tsx
import { ContentContainer } from "@/shared/components/content-container";
import { Section } from "@/shared/components/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { MessageCircle } from "lucide-react";

export default function ContactCta() {
    if (!MESSENGER_URL) return null;

    return (
        <Section className="py-16 md:py-24">
            <ContentContainer>
                <div className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/40 px-6 py-12 text-center md:py-16">
                    <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <MessageCircle className="size-6" aria-hidden />
                    </span>
                    <div className="space-y-2">
                        <h2 className="text-balance text-3xl font-semibold tracking-tight">
                            Have a question?
                        </h2>
                        <p className="mx-auto max-w-md text-pretty text-muted-foreground">
                            Not sure which gear fits? Message us and we&apos;ll
                            help you choose.
                        </p>
                    </div>
                    <a
                        href={MESSENGER_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: "2xl" })}
                    >
                        <MessageCircle className="size-4" aria-hidden />
                        Chat on Messenger
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </div>
            </ContentContainer>
        </Section>
    );
}
