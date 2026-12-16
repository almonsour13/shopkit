import { APP_CONFIG } from "@/config/app-config";
import { Image } from "@/shared/components/image";
import { cn } from "@/shared/lib/utils";

type LogoProps = {
    className?: string;
};

export function Logo({ className }: LogoProps) {
    return (
        <Image
            src="/logo-icon.svg"
            fallbackSrc="/image-placeholder-abstract.svg"
            width={40}
            height={40}
            className={cn("h-auto w-10 aspect-square", className)}
            alt={`${APP_CONFIG.name} logo`}
        />
    );
}
