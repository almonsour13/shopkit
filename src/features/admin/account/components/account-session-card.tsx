"use client";

import { useAuth } from "@/features/auth";
import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// New: sign out from the Account page, with a plain explanation of how
// sessions behave (12 hour cookie; a name or password change ends the others).
export default function AccountSessionCard() {
    const { logout } = useAuth();
    const [isSigningOut, setIsSigningOut] = useState(false);

    const signOut = async () => {
        setIsSigningOut(true);
        try {
            await logout();
        } catch {
            toast.error("Couldn't sign you out. Try again.");
            setIsSigningOut(false);
        }
    };

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Session</CardTitle>
                <CardDescription>
                    You&apos;re signed in on this device.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    <li>Sessions end automatically after 12 hours.</li>
                    <li>
                        Changing your password or display name signs you out on
                        your other devices.
                    </li>
                </ul>
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    className="self-start"
                    disabled={isSigningOut}
                    onClick={signOut}
                >
                    <LogOut aria-hidden />
                    {isSigningOut ? "Signing out..." : "Sign out"}
                </Button>
            </CardContent>
        </Card>
    );
}
