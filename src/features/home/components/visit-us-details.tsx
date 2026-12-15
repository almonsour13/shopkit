import { FacebookIcon } from "@/shared/components/facebook-icon";
import { IconBadge } from "@/shared/components/icon-badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { STORE_INFO } from "@/config/store-info";
import { MapPin, MessageCircle, Phone } from "lucide-react";

const ACTION = buttonVariants({ size: "lg", variant: "outline" });

export default function VisitUsDetails() {
    const { mapUrl } = STORE_INFO;

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
                <IconBadge icon={MapPin} />
                <address className="flex flex-col gap-1 not-italic">
                    <p className="text-lg font-semibold leading-tight">{STORE_INFO.name}</p>
                    <p className="text-sm text-muted-foreground">{STORE_INFO.address.line1}</p>
                    {STORE_INFO.address.line2 && (
                        <p className="text-sm text-muted-foreground">{STORE_INFO.address.line2}</p>
                    )}
                </address>
            </div>

            <div className="flex flex-wrap gap-2">
                {mapUrl && (
                    <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg" })}>
                        <MapPin className="size-4" aria-hidden />
                        Get directions
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                )}
                {MESSENGER_URL && (
                    <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className={ACTION}>
                        <MessageCircle className="size-4" aria-hidden />
                        Messenger
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                )}
                {STORE_INFO.facebookUrl && (
                    <a href={STORE_INFO.facebookUrl} target="_blank" rel="noopener noreferrer" className={ACTION}>
                        <FacebookIcon className="size-4" aria-hidden />
                        Facebook
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                )}
                {STORE_INFO.phone && (
                    <a href={`tel:${STORE_INFO.phone.replace(/\s/g, "")}`} className={ACTION}>
                        <Phone className="size-4" aria-hidden />
                        {STORE_INFO.phone}
                    </a>
                )}
            </div>
        </div>
    );
}
