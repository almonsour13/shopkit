"use client";

import { Button } from "@/shared/components/ui/button";
import { useAuth } from "@/features/auth/components/auth-provider";
import { errorMessage } from "@/shared/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
    const router = useRouter();
    const { logout } = useAuth();
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleLogout() {
        setError("");
        setIsSubmitting(true);
        try {
            await logout();
            router.replace("/login");
            router.refresh();
        } catch (reason) {
            setError(errorMessage(reason));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col items-center gap-2">
            <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleLogout}
            >
                {isSubmitting ? "Signing out..." : "Sign out"}
            </Button>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
