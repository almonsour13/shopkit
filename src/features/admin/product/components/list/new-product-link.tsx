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
            <span className="hidden sm:block">New product</span>
            <Plus className="size-5" aria-hidden />
        </Link>
    );
}
