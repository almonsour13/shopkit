import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { getCurrentAdmin } from "@/features/auth/session";
import { redirect } from "next/navigation";

async function LoginContent() {
    const admin = await getCurrentAdmin();
    if (admin) redirect("/admin");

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
