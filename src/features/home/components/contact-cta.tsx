// contact-cta.tsx
import { ContentContainer } from "@/shared/components/content-container";
import { IconBadge } from "@/shared/components/icon-badge";
import { Section } from "@/shared/components/section";
import { SectionHeading } from "@/shared/components/section-heading";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { MessageCircle } from "lucide-react";

export default function ContactCta() {
    if (!MESSENGER_URL) return null;

    return (
        <Section className="py-16 md:py-24">
            <ContentContainer>
                <div className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/40 px-6 py-12 text-center md:py-16">
                    <IconBadge icon={MessageCircle} size="lg" tone="solid" />
                    <SectionHeading
                        title="Have a question?"
                        description="Not sure which gear fits? Message us and we&apos;ll help you choose."
                        align="center"
                        titleClassName="text-3xl"
                        descriptionClassName="mx-auto max-w-md"
                    />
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
