import { APP_CONFIG } from "@/shared/lib/app-config";
import { cn } from "@/shared/lib/utils";
import Image from "next/image";

type LogoProps = {
    className?: string;
};

export default function Logo({ className }: LogoProps) {
    return (
        <Image
            src="/logo.png"
            width={40}
            height={40}
            className={cn("h-auto w-10 aspect-square", className)}
            alt={`${APP_CONFIG.name} logo`}
        />
    );
}
