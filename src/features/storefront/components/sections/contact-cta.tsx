import { Section } from "@/features/storefront/components/sections/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { MessageCircle } from "lucide-react";

export default function ContactCta() {
    if (!MESSENGER_URL) return null;

    return (
        <Section
            title="Have a question?"
            description="Not sure which gear fits? Message us and we'll help you choose."
            align="center"
            className="md:py-20"
        >
            <div className="flex justify-center">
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
        </Section>
    );
}
