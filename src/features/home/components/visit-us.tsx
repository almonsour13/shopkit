"use client";

import { FacebookIcon } from "@/shared/components/facebook-icon";
import { ContentContainer } from "@/shared/components/content-container";
import { Section } from "@/shared/components/section";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { MESSENGER_URL } from "@/shared/lib/messenger";
import { DAY_NAMES, STORE_INFO } from "@/shared/lib/store-info";
import { cn } from "@/shared/lib/utils";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { useSyncExternalStore } from "react";

const toMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
};

const formatTime = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

// Return a stable primitive snapshot to keep useSyncExternalStore consistent.
function shopNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: STORE_INFO.timeZone,
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type: string) =>
        parts.find((p) => p.type === type)?.value ?? "";
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
        get("weekday"),
    );
    return day * 1440 + Number(get("hour")) * 60 + Number(get("minute"));
}

function subscribeToShopClock(onChange: () => void) {
    const interval = setInterval(onChange, 60_000);
    return () => clearInterval(interval);
}

const getServerShopClock = () => null;

const ACTION = cn(buttonVariants({ size: "lg", variant: "outline" }));

export default function VisitUs() {
    const { mapUrl, mapEmbedUrl } = STORE_INFO;
    const minuteOfWeek = useSyncExternalStore(
        subscribeToShopClock,
        shopNow,
        getServerShopClock,
    );
    const todayIndex =
        minuteOfWeek === null ? null : Math.floor(minuteOfWeek / 1440);
    const minutes = minuteOfWeek === null ? null : minuteOfWeek % 1440;
    const today = todayIndex === null ? null : STORE_INFO.hours[todayIndex];
    const isOpen =
        minutes !== null &&
        today !== null &&
        minutes >= toMinutes(today.open) &&
        minutes < toMinutes(today.close);

    return (
        <Section id="visit-us-title" aria-labelledby="visit-us-title">
            <ContentContainer className="space-y-8">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Visit us
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Drop by to see the gear in person.
                    </p>
                </div>

                <Card
                    className={cn(
                        "grid gap-0 overflow-hidden p-0",
                        mapEmbedUrl && "lg:grid-cols-2",
                    )}
                >
                    {/* info */}
                    <div className="flex flex-col gap-8 p-6 md:p-8">
                        {/* address */}
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <MapPin className="size-5" aria-hidden />
                                </span>
                                <address className="space-y-0.5 not-italic">
                                    <p className="text-lg font-semibold leading-tight">
                                        {STORE_INFO.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {STORE_INFO.address.line1}
                                    </p>
                                    {STORE_INFO.address.line2 && (
                                        <p className="text-sm text-muted-foreground">
                                            {STORE_INFO.address.line2}
                                        </p>
                                    )}
                                </address>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {mapUrl && (
                                    <a
                                        href={mapUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={buttonVariants({ size: "lg" })}
                                    >
                                        <MapPin
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Get directions
                                        <span className="sr-only">
                                            (opens in a new tab)
                                        </span>
                                    </a>
                                )}
                                {MESSENGER_URL && (
                                    <a
                                        href={MESSENGER_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={ACTION}
                                    >
                                        <MessageCircle
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Messenger
                                        <span className="sr-only">
                                            (opens in a new tab)
                                        </span>
                                    </a>
                                )}
                                {STORE_INFO.facebookUrl && (
                                    <a
                                        href={STORE_INFO.facebookUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={ACTION}
                                    >
                                        <FacebookIcon
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Facebook
                                        <span className="sr-only">
                                            (opens in a new tab)
                                        </span>
                                    </a>
                                )}
                                {STORE_INFO.phone && (
                                    <a
                                        href={`tel:${STORE_INFO.phone.replace(/\s/g, "")}`}
                                        className={ACTION}
                                    >
                                        <Phone className="size-4" aria-hidden />
                                        {STORE_INFO.phone}
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* hours */}
                        <div className="space-y-3 border-t pt-6">
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    <Clock className="size-4" aria-hidden />
                                    Opening hours
                                </h3>
                                {minuteOfWeek !== null && (
                                    <span
                                        className={cn(
                                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                                            isOpen
                                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500"
                                                : "bg-muted text-muted-foreground",
                                        )}
                                        aria-live="polite"
                                    >
                                        <span
                                            className={cn(
                                                "size-1.5 rounded-full",
                                                isOpen
                                                    ? "bg-emerald-500"
                                                    : "bg-muted-foreground/50",
                                            )}
                                            aria-hidden
                                        />
                                        {isOpen ? "Open now" : "Closed now"}
                                    </span>
                                )}
                            </div>

                            <dl className="text-sm">
                                {STORE_INFO.hours.map((h, day) => {
                                    const isToday = todayIndex === day;
                                    return (
                                        <div
                                            key={day}
                                            aria-current={
                                                isToday ? "date" : undefined
                                            }
                                            className={cn(
                                                "-mx-2 flex justify-between gap-4 rounded-md px-2 py-1.5",
                                                isToday &&
                                                    "bg-muted font-semibold",
                                            )}
                                        >
                                            <dt
                                                className={
                                                    isToday
                                                        ? undefined
                                                        : "text-muted-foreground"
                                                }
                                            >
                                                {DAY_NAMES[day]}
                                            </dt>
                                            <dd
                                                className={cn(
                                                    "tabular-nums",
                                                    !h &&
                                                        "text-muted-foreground",
                                                )}
                                            >
                                                {h
                                                    ? `${formatTime(h.open)} – ${formatTime(h.close)}`
                                                    : "Closed"}
                                            </dd>
                                        </div>
                                    );
                                })}
                            </dl>
                        </div>
                    </div>

                    {mapEmbedUrl && (
                        <div className="min-h-80 border-t lg:border-l lg:border-t-0">
                            <iframe
                                title={`Map showing ${STORE_INFO.name}`}
                                src={mapEmbedUrl}
                                className="h-full min-h-80 w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    )}
                </Card>
            </ContentContainer>
        </Section>
    );
}
