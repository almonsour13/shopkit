import { ContentContainer } from "@/shared/components/content-container";
import { STORE_INFO } from "@/shared/lib/store-info";
import {
    MessageCircle,
    PackageCheck,
    Store,
    Wrench,
    type LucideIcon,
} from "lucide-react";

// Edit these to match what the shop can really promise.
const POINTS: { icon: LucideIcon; title: string; text: string }[] = [
    {
        icon: Store,
        title: "Local shop",
        text: `Visit us at ${STORE_INFO.address.line1} and see the gear in person.`,
    },
    {
        icon: PackageCheck,
        title: "Live stock",
        text: "What you see on the site is what we have on the shelf.",
    },
    {
        icon: MessageCircle,
        title: "Order on Messenger",
        text: "No online payment. Confirm payment and delivery with us.",
    },
    {
        icon: Wrench,
        title: "Gear advice",
        text: "Not sure what to buy? Ask us which rod or line fits.",
    },
];

export default function TrustStrip() {
    return (
        <section
            aria-label="Why shop with us"
            className="border-y bg-muted/30 px-4 py-6"
        >
            <ContentContainer>
                <ul className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                    {POINTS.map(({ icon: Icon, title, text }) => (
                        <li key={title} className="flex items-start gap-3">
                            <span
                                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                                aria-hidden
                            >
                                <Icon className="size-5" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-semibold">{title}</p>
                                <p className="text-sm text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </ContentContainer>
        </section>
    );
}
