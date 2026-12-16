import { APP_CONFIG } from "@/config/app-config";
import { cn } from "@/shared/lib/utils";
import Image from "next/image";

type LogoProps = {
    className?: string;
};

export function Logo({ className }: LogoProps) {
    return (
        <Image
            src="/logo.png"
            placeholder="empty"
            width={40}
            height={40}
            className={cn("h-auto w-10 aspect-square", className)}
            alt={`${APP_CONFIG.name} logo`}
        />
    );
}
