import type { ReactNode } from "react";
import { TableCell, TableRow } from "@/shared/components/ui/table";
import { cn } from "@/shared/lib/utils";

type TableEmptyRowProps = {
    colSpan: number;
    children: ReactNode;
    className?: string;
};

// Usage: <TableEmptyRow colSpan={4}>No records found.</TableEmptyRow>
export function TableEmptyRow({
    colSpan,
    children,
    className,
}: TableEmptyRowProps) {
    return (
        <TableRow className="hover:bg-transparent">
            <TableCell
                colSpan={colSpan}
                className={cn(
                    "h-24 text-center text-sm text-muted-foreground",
                    className,
                )}
            >
                {children}
            </TableCell>
        </TableRow>
    );
}
