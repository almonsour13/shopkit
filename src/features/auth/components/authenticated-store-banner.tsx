"use client";

import { useAuth } from "@/features/auth/components/auth-provider";
import ContentContainer from "@/shared/components/content-container";
import Link from "next/link";

export function AuthenticatedStoreBanner() {
    const { user, logout } = useAuth();

    return user ? (
        <div className="px-4 h-10 w-full flex items-center bg-secondary">
            <ContentContainer>
                <div className="flex justify-between">
                    <Link href="/admin">Dashboard</Link>
                    <button onClick={logout}>Logout</button>
                </div>
            </ContentContainer>
        </div>
    ) : null;
}
