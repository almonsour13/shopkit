// Reports use UTC calendar days, the same as the dashboard and the API.
export type ReportRange = { from: string; to: string };

const iso = (date: Date) => date.toISOString().slice(0, 10);

export const lastDays = (days: number): ReportRange => {
    const end = new Date();
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    return { from: iso(start), to: iso(end) };
};

export const thisMonth = (): ReportRange => {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    return { from: iso(start), to: iso(now) };
};

export const lastMonth = (): ReportRange => {
    const now = new Date();
    const start = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
    );
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
    return { from: iso(start), to: iso(end) };
};

export const REPORT_PRESETS: { label: string; range: () => ReportRange }[] = [
    { label: "7 days", range: () => lastDays(7) },
    { label: "30 days", range: () => lastDays(30) },
    { label: "90 days", range: () => lastDays(90) },
    { label: "This month", range: thisMonth },
    { label: "Last month", range: lastMonth },
];

export const marginPercent = (profit: number, revenue: number) =>
    revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0;
