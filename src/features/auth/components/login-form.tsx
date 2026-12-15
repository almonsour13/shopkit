"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { AUTH_PATHS } from "@/features/auth/constants";
import { useAuth } from "@/features/auth/components/auth-provider";
import LoginPasswordField from "@/features/auth/components/login-password-field";
import { FormAlert } from "@/shared/components/form-alert";
import { Logo } from "@/shared/components/logo";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { errorMessage } from "@/shared/lib/api";
import { APP_CONFIG } from "@/shared/lib/app-config";

export default function LoginForm() {
    const router = useRouter();
    const { login, status } = useAuth();
    const [username, setUsername] = useState("admin");
    const [password, setPassword] = useState("admin123");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (status === "authenticated") router.replace(AUTH_PATHS.admin);
    }, [status, router]);

    const canSubmit =
        username.trim() !== "" &&
        password !== "" &&
        !isSubmitting &&
        status !== "loading";

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canSubmit) return;

        setError("");
        setIsSubmitting(true);

        try {
            await login({ username: username.trim(), password });
            router.replace(AUTH_PATHS.admin);
            router.refresh();
        } catch (reason) {
            setError(errorMessage(reason));
            setPassword("");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
            <div className="w-full max-w-sm space-y-8">
                <header className="flex flex-col items-center gap-4 text-center">
                    <Logo className="w-14" />
                    <div className="space-y-1.5">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Welcome back
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Sign in to the {APP_CONFIG.name} admin
                        </p>
                    </div>
                </header>

                <Card className="p-6 sm:p-8">
                    <form
                        onSubmit={submit}
                        noValidate
                        className="flex flex-col gap-5"
                    >
                        {error && (
                            <FormAlert
                                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                                icon={
                                    <AlertCircle
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden
                                    />
                                }
                            >
                                <p className="font-medium">{error}</p>
                            </FormAlert>
                        )}

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                name="username"
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                autoFocus
                                required
                                className="h-11"
                                disabled={isSubmitting}
                                value={username}
                                onChange={(event) =>
                                    setUsername(event.target.value)
                                }
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="password">Password</Label>
                            <LoginPasswordField
                                disabled={isSubmitting}
                                value={password}
                                onChange={setPassword}
                            />
                        </div>

                        <Button
                            type="submit"
                            size="xl"
                            className="w-full"
                            disabled={!canSubmit}
                        >
                            {isSubmitting && (
                                <Loader2
                                    className="size-4 animate-spin"
                                    aria-hidden
                                />
                            )}
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </Card>
            </div>
        </main>
    );
}
