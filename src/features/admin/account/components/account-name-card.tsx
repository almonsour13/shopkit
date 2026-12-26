import AccountNameForm from "@/features/admin/account/components/account-name-form";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";

export default function AccountNameCard({ name }: { name: string }) {
    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle>Display name</CardTitle>
                <CardDescription>
                    Shown in the admin menu.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AccountNameForm name={name} />
            </CardContent>
        </Card>
    );
}
