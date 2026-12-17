"use client";

import { APP_CONFIG } from "@/config/app-config";
import { useAuth } from "@/features/auth/components/auth-provider";
import LoginPasswordField from "@/features/auth/components/login-password-field";
import { AUTH_PATHS } from "@/features/auth/constants";
import { ContentContainer } from "@/shared/components/content-container";
import { FormAlert } from "@/shared/components/form-alert";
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
        <main className="bg-primary">
            <ContentContainer className="min-h-dvh  flex flex-col md:flex-row items-center">
                <div className="flex-1  min-h-full flex items-center justify-center p-4">
                    <div className="flex flex-col w-fit  justify-start gap-4 text-primary-foreground ">
                        <div className="flex items-center gap-3">
                            <div className="size-12">
                                <Logo className="w-full" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <p className="font-semibold tracking-tight text-secondary">
                                    {APP_CONFIG.name}
                                </p>
                                <p className="text-sm text-primary-foreground/75">
                                    Store administration
                                </p>
                            </div>
                        </div>
                        <h1 className="text-5xl md:text-7xl lg:text-8xl text-balance font-bold leading-none tracking-tight">
                            Keep your store moving.
                        </h1>
                        <p className="max-w-md text-pretty text-primary-foreground/80 md:text-lg">
                            Manage products, orders, and inventory from one
                            place.
                        </p>
                    </div>
                </div>
                <div className="fleax-1 w-full rounded-b-none md:rounded-b-md min-h-full md:max-w-lg flex items-center justify-center md:m-4">
                    <Card className="w-full border-none py-8 pb-12 md:p-8 md:py-12">
                        <CardHeader className="border-ba">
                            <CardTitle className="text-4xl md:text-4xl">
                                {" "}
                                Sign in
                            </CardTitle>
                            <CardDescription>
                                Sign in to the {APP_CONFIG.name} admin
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
                                    size="2xl"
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
                </div>
            </ContentContainer>
        </main>
    );
}
