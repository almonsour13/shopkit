// account-password-card.tsx
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";

export default function AccountPasswordCard() {
    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Change password</CardTitle>
                <CardDescription>
                    Use at least 8 characters. Pick something you don&apos;t use
                    on other sites.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChangePasswordForm />
            </CardContent>
        </Card>
    );
}
