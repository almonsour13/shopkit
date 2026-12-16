"use client";

import { Button } from "@/shared/components/ui/button";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function AdminPwaInstallButton() {
    const [installPrompt, setInstallPrompt] =
        useState<InstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        const standaloneQuery = window.matchMedia("(display-mode: standalone)");
        const updateInstalledState = () => {
            const isIosStandalone =
                (navigator as Navigator & { standalone?: boolean }).standalone ===
                true;
            setIsInstalled(standaloneQuery.matches || isIosStandalone);
        };
        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setInstallPrompt(event as InstallPromptEvent);
        };
        const handleAppInstalled = () => {
            setIsInstalled(true);
            setInstallPrompt(null);
        };

        updateInstalledState();
        standaloneQuery.addEventListener("change", updateInstalledState);
        window.addEventListener(
            "beforeinstallprompt",
            handleBeforeInstallPrompt,
        );
        window.addEventListener("appinstalled", handleAppInstalled);

        if ("serviceWorker" in navigator) {
            void navigator.serviceWorker.register("/admin/sw.js", {
                scope: "/admin",
            });
        }

        return () => {
            standaloneQuery.removeEventListener("change", updateInstalledState);
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt,
            );
            window.removeEventListener("appinstalled", handleAppInstalled);
        };
    }, []);

    if (isInstalled) return null;

    const installApp = async () => {
        if (!installPrompt) {
            const userAgent = navigator.userAgent;
            const isIos =
                /iPad|iPhone|iPod/.test(userAgent) ||
                (userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
            toast.info(
                isIos
                    ? "Tap Share, then choose Add to Home Screen."
                    : "Use your browser menu to install this app when it is available.",
            );
            return;
        }

        try {
            await installPrompt.prompt();
            const { outcome } = await installPrompt.userChoice;
            setInstallPrompt(null);
            if (outcome === "accepted") setIsInstalled(true);
        } catch {
            toast.error("The app could not be installed. Please try again.");
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="2xl"
            className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
            onClick={installApp}
        >
            <Download data-icon="inline-start" aria-hidden="true" />
            Install app
        </Button>
    );
}
