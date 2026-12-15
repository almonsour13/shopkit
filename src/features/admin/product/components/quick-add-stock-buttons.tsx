import { Button } from "@/shared/components/ui/button";

const QUICK_ADD = [5, 10, 25, 50];

type QuickAddStockButtonsProps = {
    disabled: boolean;
    onSelect: (amount: number) => void;
};

export default function QuickAddStockButtons({
    disabled,
    onSelect,
}: QuickAddStockButtonsProps) {
    return (
        <div className="grid grid-cols-4 gap-2 pt-1">
            {QUICK_ADD.map((amount) => (
                <Button
                    key={amount}
                    type="button"
                    variant="outline"
                    className="tabular-nums"
                    disabled={disabled}
                    onClick={() => onSelect(amount)}
                >
                    +{amount}
                </Button>
            ))}
        </div>
    );
}
