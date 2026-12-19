import Link from "next/link";
import { EmptyState } from "@/shared/components/empty-state";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";

type FormLoadErrorProps = {
    notFound: boolean;
    onRetry: () => void;
};

export default function FormLoadError({
    notFound,
    onRetry,
}: FormLoadErrorProps) {
    return (
        <EmptyState
            title={
                notFound
                    ? "Product not found"
                    : "We couldn't load this product"
            }
            action={
                notFound ? (
                    <Link
                        href="/admin/products"
                        className={buttonVariants({ variant: "outline" })}
                    >
                        Back to products
                    </Link>
                ) : (
                    <Button variant="outline" onClick={onRetry}>
                        {COMMON_COPY.tryAgain}
                    </Button>
                )
            }
        />
    );
}
