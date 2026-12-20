// The currency of every price in the store.
export const STORE_CURRENCY = "PHP";

export function formatMoney(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === "") return "—";
    const amount = typeof value === "number" ? value : Number(value);
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: STORE_CURRENCY,
    }).format(amount);
}
export const dateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});

export const longDateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "long",
});

// Shared by the dashboard and reports charts (previously copied in each file).
// Day keys from the report APIs are UTC dates (YYYY-MM-DD), so they are parsed
// and formatted in UTC to avoid shifting a day in other time zones.
export const parseDayKey = (value: string) => new Date(`${value}T00:00:00Z`);

export const dayLabelFormat = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

export const longDayLabelFormat = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
});

export const compactNumberFormat = new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
});
