import { cn } from "cn";

export default function Logo({ className }: { className?: string }) {
    return (
        <img
            src="logo.png"
            className={cn("w-10 aspect-square", className)}
            alt="logo"
        />
    );
}
