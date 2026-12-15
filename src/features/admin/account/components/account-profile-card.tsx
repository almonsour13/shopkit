// account-profile-card.tsx
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { DateText } from "@/shared/components/date-text";
import { ShieldCheck } from "lucide-react";

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]!.toUpperCase())
        .join("") || "?";

export default function AccountProfileCard({
    name,
    username,
    createdAt,
}: {
    name: string;
    username: string;
    createdAt?: Date | string;
}) {
    const rows = [
        {
            label: "Username",
            value: <span className="font-mono">@{username}</span>,
        },
        { label: "Role", value: "Administrator" },
        ...(createdAt
            ? [
                  {
                      label: "Member since",
                      value: <DateText value={createdAt} variant="long" />,
                  },
              ]
            : []),
    ];

    return (
        <Card>
            <CardHeader className="border-b">
                <div className="flex items-center gap-4">
                    <div
                        className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground"
                        aria-hidden
                    >
                        {initials(name)}
                    </div>
                    <div className="min-w-0 space-y-1.5">
                        <h2 className="truncate text-2xl font-semibold tracking-tight">
                            {name}
                        </h2>
                        <Badge variant="secondary">
                            <ShieldCheck className="size-3" aria-hidden />
                            Administrator
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Account details
                </p>
                <dl className="divide-y text-sm">
                    {rows.map((row) => (
                        // Keep the final row flush with CardContent's own bottom padding.
                        <div
                            key={row.label}
                            className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0"
                        >
                            <dt className="shrink-0 text-muted-foreground">
                                {row.label}
                            </dt>
                            <dd className="min-w-0 break-words text-right font-medium">
                                {row.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </CardContent>
        </Card>
    );
}
