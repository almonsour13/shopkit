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
                    Shown in the admin menu. Your username (set by the store
                    configuration) can&apos;t be changed here.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AccountNameForm name={name} />
            </CardContent>
        </Card>
    );
}
