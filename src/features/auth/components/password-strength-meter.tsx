import { evaluatePassword } from "@/features/auth/lib/password-strength";
import { cn } from "@/shared/lib/utils";
import { Check, Circle } from "lucide-react";

const BAR_COLORS = [
    "bg-destructive",
    "bg-destructive",
    "bg-secondary",
    "bg-primary",
    "bg-primary",
];

const REQUIREMENTS = [
    { key: "length", label: "8 or more characters" },
    { key: "mixedCase", label: "Upper and lower case letters" },
    { key: "number", label: "A number" },
    { key: "symbol", label: "A symbol" },
] as const;

export default function PasswordStrengthMeter({
    password,
}: {
    password: string;
}) {
    const { score, label, checks } = evaluatePassword(password);
    if (!password) return null;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
                <div className="flex flex-1 gap-1" aria-hidden>
                    {[1, 2, 3, 4].map((bar) => (
                        <span
                            key={bar}
                            className={cn(
                                "h-1.5 flex-1 rounded-full bg-muted transition-colors",
                                bar <= score && BAR_COLORS[score],
                            )}
                        />
                    ))}
                </div>
                <span
                    className="w-16 text-right text-xs font-medium text-muted-foreground"
                    role="status"
                >
                    {label}
                </span>
            </div>
            <ul className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                {REQUIREMENTS.map(({ key, label: text }) => (
                    <li
                        key={key}
                        className={cn(
                            "flex items-center gap-1.5",
                            checks[key] && "text-foreground",
                        )}
                    >
                        {checks[key] ? (
                            <Check className="size-3.5 text-primary" aria-hidden />
                        ) : (
                            <Circle className="size-3.5" aria-hidden />
                        )}
                        {text}
                    </li>
                ))}
            </ul>
        </div>
    );
}
