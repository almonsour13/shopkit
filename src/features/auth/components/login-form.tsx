"use client";

import { APP_CONFIG } from "@/config/app-config";
import { useAuth } from "@/features/auth/components/auth-provider";
import LoginPasswordField from "@/features/auth/components/login-password-field";
import { AUTH_PATHS } from "@/features/auth/constants";
import { HERO_IMAGE } from "@/features/home/components/hero";
import { ContentContainer } from "@/shared/components/content-container";
import { FormAlert } from "@/shared/components/form-alert";
import { Image } from "@/shared/components/image";
import { Logo } from "@/shared/components/logo";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { errorMessage } from "@/shared/lib/api";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

export default function LoginForm() {
    const router = useRouter();
    const { login, status } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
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
        <main className="bg-primary isolate relative">
            <Image
                src={HERO_IMAGE}
                alt=""
                fill
                preload
                sizes="100vw"
                className="-z-20 object-cover"
            />
            <div
                className="absolute inset-0 -z-10 bg-linear-to-t from-primary via-primary/90 lg:via-primary/40 to-primary/60 lg:to-primary/30 lg:bg-linear-to-r"
                aria-hidden="true"
            />
            <ContentContainer className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-8 lg:flex-row lg:gap-16">
                <div className="flex w-full max-w-md flex-col gap-6 text-primary-foreground lg:max-w-none lg:flex-1">
                    <div className="flex items-center justify-center gap-3 lg:justify-start">
                        <Logo className="w-12" />
                        <div>
                            <p className="font-semibold tracking-tight">
                                {APP_CONFIG.name}
                            </p>
                            <p className="text-sm text-primary-foreground/75">
                                Staff area
                            </p>
                        </div>
                    </div>
                    <div className="sr-only flex-col gap-4 lg:not-sr-only lg:flex">
                        <h1 className="text-balance text-7xl font-bold leading-tight tracking-tight">
                            Every order, ready to go.
                        </h1>
                        <p className="max-w-md text-pretty text-lg text-primary-foreground/80">
                            Check new orders, update stock, and manage your
                            products from one place.
                        </p>
                    </div>
                </div>
                <div className="flex w-full max-w-md flex-col gap-4">
                    <Card className="w-full border-none py-8 md:px-4">
                        <CardHeader>
                            <CardTitle className="text-2xl">
                                Welcome back
                            </CardTitle>
                            <CardDescription>
                                Sign in to manage {APP_CONFIG.name}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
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
                                        placeholder="Enter your username"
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
                        </CardContent>
                    </Card>
                    <Link
                        href="/"
                        className="self-center rounded-md px-2 py-1 text-sm text-primary-foreground/80 underline-offset-4 hover:text-primary-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
                    >
                        Back to store
                    </Link>
                </div>
            </ContentContainer>
        </main>
    );
}
