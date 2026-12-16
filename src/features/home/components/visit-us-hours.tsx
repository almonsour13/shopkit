"use client";

import { DAY_NAMES, STORE_INFO } from "@/config/store-info";
import { cn } from "@/shared/lib/utils";
import { Clock } from "lucide-react";
import { useSyncExternalStore } from "react";

const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
};

const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
};

function shopNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: STORE_INFO.timeZone,
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return day * 1440 + Number(get("hour")) * 60 + Number(get("minute"));
}

function subscribeToShopClock(onChange: () => void) {
    const interval = setInterval(onChange, 60_000);
    return () => clearInterval(interval);
}

const getServerShopClock = () => null;

export default function VisitUsHours() {
    const minuteOfWeek = useSyncExternalStore(subscribeToShopClock, shopNow, getServerShopClock);
    const todayIndex = minuteOfWeek === null ? null : Math.floor(minuteOfWeek / 1440);
    const minutes = minuteOfWeek === null ? null : minuteOfWeek % 1440;
    const today = todayIndex === null ? null : STORE_INFO.hours[todayIndex];
    const isOpen = minutes !== null && today !== null && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close);

    return (
        <div className="flex flex-col gap-3 border-t pt-6">
            <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <Clock className="size-4" aria-hidden />
                    Opening hours
                </h3>
                {minuteOfWeek !== null && (
                    <span
                        className={cn(
                            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
                            isOpen ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                        )}
                        aria-live="polite"
                    >
                        <span
                            className={cn(
                                "size-2 rounded-full",
                                isOpen ? "bg-primary" : "bg-muted-foreground/50",
                            )}
                            aria-hidden
                        />
                        {isOpen ? "Open now" : "Closed now"}
                    </span>
                )}
            </div>
            <dl className="text-sm">
                {STORE_INFO.hours.map((hours, day) => {
                    const isToday = todayIndex === day;
                    return (
                        <div
                            key={day}
                            aria-current={isToday ? "date" : undefined}
                            className={cn(
                                "-mx-2 flex justify-between gap-4 rounded-md px-2 py-1",
                                isToday && "bg-muted font-semibold",
                            )}
                        >
                            <dt className={isToday ? undefined : "text-muted-foreground"}>
                                {DAY_NAMES[day]}
                            </dt>
                            <dd className={cn("tabular-nums", !hours && "text-muted-foreground")}>
                                {hours ? `${formatTime(hours.open)} – ${formatTime(hours.close)}` : "Closed"}
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </div>
    );
}
