// form-footer.tsx
import { Button } from "@/shared/components/ui/button";
import { Loader2 } from "lucide-react";

export default function FormFooter({
    isEdit,
    isBusy,
    hasChanges,
    onCancel,
}: {
    isEdit: boolean;
    isBusy: boolean;
    hasChanges: boolean;
    onCancel: () => void;
}) {
    return (
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 flex items-center justify-between gap-3 border-t bg-background/90 px-4 py-3 backdrop-blur supports-backdrop-filter:bg-background/70">
            <div className="min-h-5 min-w-0" aria-live="polite">
                {hasChanges && (
                    <p className="flex items-center gap-2 text-sm font-medium">
                        <span
                            className="size-2 shrink-0 rounded-full bg-amber-500"
                            aria-hidden
                        />
                        <span className="truncate">Unsaved changes</span>
                    </p>
                )}
            </div>

            <div className="flex shrink-0 gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    size="xl"
                    disabled={isBusy}
                    onClick={onCancel}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    size="xl"
                    className="min-w-32"
                    disabled={isBusy || (isEdit && !hasChanges)}
                >
                    {isBusy && (
                        <Loader2 className="size-4 animate-spin" aria-hidden />
                    )}
                    {isBusy
                        ? "Saving..."
                        : isEdit
                          ? "Save changes"
                          : "Add product"}
                </Button>
            </div>
        </div>
    );
}
