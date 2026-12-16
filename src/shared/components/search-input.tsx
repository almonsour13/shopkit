import { Card } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Search } from "lucide-react";

type SearchInputProps = {
    search: string;
    onSearchChange: (value: string) => void;
    label?: string;
    placeholder?: string;
};

export function SearchInput({
    search,
    onSearchChange,
    label = "Search products",
    placeholder = "Search products...",
}: SearchInputProps) {
    return (
        // Zero vertical padding keeps the 40px search control aligned; the input resets its own padding, border, and ring to sit cleanly inside the Card.
        <Card className="h-11 flex-row items-center gap-2 px-3 py-0 focus-within:ring-2 focus-within:ring-ring md:w-80 md:shrink-0">
            <Search
                className="size-5 shrink-0 text-muted-foreground"
                aria-hidden
            />
            <Input
                type="search"
                aria-label={label}
                className="border-none bg-transparent p-0 shadow-none outline-none ring-0 focus-visible:ring-0"
                placeholder={placeholder}
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
            />
        </Card>
    );
}
