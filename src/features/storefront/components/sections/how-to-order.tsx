import { Section } from "@/features/storefront/components/sections/section";
import { Card } from "@/shared/components/ui/card";
import { MessageCircle, Search, ShoppingCart } from "lucide-react";

const STEPS = [
    {
        icon: Search,
        title: "Browse",
        text: "Find the gear you need in our catalog.",
    },
    {
        icon: ShoppingCart,
        title: "Build your order",
        text: "Add items to your order. No account needed.",
    },
    {
        icon: MessageCircle,
        title: "Message us",
        text: "Send your order on Messenger and we'll confirm payment and delivery.",
    },
];

export default function HowToOrder() {
    return (
        <Section title="How to order" tone="muted">
            <ol className="grid gap-4 md:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, text }, i) => (
                    <li key={title}>
                        <Card className="h-full gap-3 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <Icon className="size-5" aria-hidden />
                                </div>
                                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    Step {i + 1}
                                </span>
                            </div>
                            <h3 className="text-lg font-semibold">{title}</h3>
                            <p className="text-sm text-muted-foreground">
                                {text}
                            </p>
                        </Card>
                    </li>
                ))}
            </ol>
        </Section>
    );
}
