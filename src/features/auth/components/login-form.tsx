"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { errorMessage } from "@/shared/lib/api";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
    const router = useRouter();
    const { login, status } = useAuth();
    const [username, setUsername] = useState("admin");
    const [password, setPassword] = useState("admin123");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            await login({ username, password });
            router.replace("/admin");
            router.refresh();
        } catch (reason) {
            setError(errorMessage(reason));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
            <div className="w-full max-w-md space-y-6">
                <header className="space-y-1 text-center">
                    <p className="text-sm font-medium text-muted-foreground">
                        Ethan Fishing
                    </p>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Admin sign in
                    </h1>
                </header>
                <Card className="p-6 sm:p-8">
                    <form onSubmit={submit} className="flex flex-col gap-5">
                        {error && (
                            <p
                                role="alert"
                                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                            >
                                {error}
                            </p>
                        )}
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                autoComplete="username"
                                autoFocus
                                required
                                value={username}
                                onChange={(event) =>
                                    setUsername(event.target.value)
                                }
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                        </div>
                        <Button
                            type="submit"
                            size="lg"
                            disabled={isSubmitting || status === "loading"}
                        >
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>
                </Card>
            </div>
        </main>
    );
}
