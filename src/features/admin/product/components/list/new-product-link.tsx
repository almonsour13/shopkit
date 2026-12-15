import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";
import { Plus } from "lucide-react";
import Link from "next/link";

type NewProductLinkProps = {
    className?: string;
};

export default function NewProductLink({ className }: NewProductLinkProps) {
    return (
        <Link
            href="/admin/products/new"
            className={cn(buttonVariants({ size: "xl" }), className)}
        >
            New Product <Plus className="size-5" />
        </Link>
    );
}
