"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface BackButtonProps {
    fallbackUrl?: string;
}

export default function BackButton({ fallbackUrl = "/" }: BackButtonProps) {
    const router = useRouter();

    const handleBack = () => {
        if (window.history.length > 1) {
            router.back();
        } else {
            router.push(fallbackUrl);
        }
    };

    return (
        <button
            type="button"
            onClick={handleBack}
            className="cursor-pointer"
            aria-label="Go back"
        >
            <ArrowLeft size={24} />
        </button>
    );
}
