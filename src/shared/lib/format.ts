export function formatMoney(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === "") return "—";
    const amount = typeof value === "number" ? value : Number(value);
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
    }).format(amount);
}
export const dateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});

export const longDateFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "long",
});
