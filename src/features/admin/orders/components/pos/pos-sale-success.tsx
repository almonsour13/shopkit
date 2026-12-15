import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { MoneyText } from "@/shared/components/money-text";
import { cn } from "@/shared/lib/utils";
import { CheckCircle2, Plus } from "lucide-react";
import Link from "next/link";

type PosSaleSuccessProps = {
    number: number;
    total: number;
    onNewSale: () => void;
};

export default function PosSaleSuccess({ number, total, onNewSale }: PosSaleSuccessProps) {
    return (
        <Card className="mx-auto w-full max-w-xl">
            <CardHeader className="items-center text-center">
                <CheckCircle2 className="size-12 text-primary" aria-hidden />
                <CardTitle className="text-2xl">Sale completed</CardTitle>
                <p className="text-muted-foreground">Order #{number} has been recorded.</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-y py-4">
                    <span className="font-medium">Total</span>
                    <span className="text-2xl font-semibold tabular-nums"><MoneyText value={total} /></span>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={onNewSale} className={cn(buttonVariants(), "flex-1")}>
                        <Plus aria-hidden />
                        New sale
                    </button>
                    <Link href={`/admin/orders/${number}`} className={cn(buttonVariants({ variant: "outline" }), "flex-1")}>
                        View order
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
