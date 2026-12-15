import { Button } from "@/shared/components/ui/button";
import { COMMON_COPY } from "@/shared/lib/copy";

export default function FormLoadError({
    notFound,
    onRetry,
}: {
    notFound: boolean;
    onRetry: () => void;
}) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center">
            <p className="text-lg font-semibold">
                {notFound
                    ? "Product not found"
                    : "We couldn't load this product"}
            </p>
            {!notFound && (
                <Button variant="outline" onClick={onRetry}>
                    {COMMON_COPY.tryAgain}
                </Button>
            )}
        </div>
    );
}
