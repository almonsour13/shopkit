import { ContentContainer } from "@/shared/components/content-container";
import { IconBadge } from "@/shared/components/icon-badge";
import { Section } from "@/shared/components/section";
import { SectionHeading } from "@/shared/components/section-heading";
import { Card, CardContent } from "@/shared/components/ui/card";
import {
    MessageCircle,
    PackageCheck,
    Search,
    ShoppingCart,
    type LucideIcon,
} from "lucide-react";

// Edit the copy to match how orders really work in your shop.
const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: Search,
        title: "Browse the gear",
        text: "Pick rods, reels, lines and lures. Stock shown is what's on the shelf.",
    },
    {
        icon: ShoppingCart,
        title: "Add to your order",
        text: "Choose the quantity and add items. Review everything before you send.",
    },
    {
        icon: MessageCircle,
        title: "Confirm on Messenger",
        text: "We review your order and message you to confirm payment and delivery.",
    },
    {
        icon: PackageCheck,
        title: "Pay and receive",
        text: "Pay us directly, then pick up in store or get it delivered.",
    },
];

export default function HowToOrder() {
    return (
        <Section id="how-to-order" aria-labelledby="how-to-order-title">
            <ContentContainer className="flex flex-col gap-6">
                <SectionHeading
                    title={<span id="how-to-order-title">How to order</span>}
                    description="Four simple steps. No online payment needed."
                />

                <ol className="grid gap-2 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map(({ icon: Icon, title, text }, i) => (
                        <li key={title} className="flex">
                            <Card className="w-full">
                                <CardContent className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <IconBadge
                                            icon={Icon}
                                            shape="rounded"
                                        />
                                        <span
                                            className="text-3xl font-semibold tabular-nums text-muted-foreground/30"
                                            aria-hidden
                                        >
                                            {String(i + 1).padStart(2, "0")}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <h3 className="font-semibold">
                                            <span className="sr-only">
                                                Step {i + 1}:{" "}
                                            </span>
                                            {title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {text}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </li>
                    ))}
                </ol>
            </ContentContainer>
        </Section>
    );
}
