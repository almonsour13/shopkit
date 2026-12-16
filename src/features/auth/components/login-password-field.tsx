"use client";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

type LoginPasswordFieldProps = {
    disabled: boolean;
    onChange: (value: string) => void;
    value: string;
};

export default function LoginPasswordField({
    disabled,
    onChange,
    value,
}: LoginPasswordFieldProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative">
            <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                className="h-11 pr-11"
                disabled={disabled}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
            >
                {showPassword ? (
                    <EyeOff className="size-4" aria-hidden />
                ) : (
                    <Eye className="size-4" aria-hidden />
                )}
            </Button>
        </div>
    );
}
