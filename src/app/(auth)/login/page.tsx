import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AUTH_PATHS, LoginForm } from "@/features/auth";
import { getCurrentAdmin } from "@/features/auth/session";

export const metadata: Metadata = {
    title: "Sign in",
    description: "Sign in to manage your store catalog, orders, and inventory.",
};

async function LoginContent() {
    const admin = await getCurrentAdmin();
    if (admin) redirect(AUTH_PATHS.admin);

    return <LoginForm />;
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-dvh items-center justify-center p-4">
                    <p role="status">Checking your sign-in...</p>
                </main>
            }
        >
            <LoginContent />
        </Suspense>
    );
}
