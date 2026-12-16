"use client";

import { Button } from "@/shared/components/ui/button";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function getBrowserInstallGuidance(userAgent: string, isIos: boolean) {
    if (isIos) {
        return "Tap your browser’s Share button, then choose Add to Home Screen.";
    }

    if (/Android/i.test(userAgent)) {
        if (/SamsungBrowser/i.test(userAgent)) {
            return "In Samsung Internet, open the menu, tap Add page to, then Home screen.";
        }
        if (/EdgA/i.test(userAgent)) {
            return "In Microsoft Edge, open the menu and choose Install app or Add to Home screen.";
        }
        if (/Firefox/i.test(userAgent)) {
            return "In Firefox, open the menu and tap Install.";
        }
        if (/Chrome/i.test(userAgent)) {
            return "In Chrome, open the menu and choose Install app or Add to Home screen.";
        }
        return "Open your browser menu and choose Install app or Add to Home screen.";
    }

    if (/Edg/i.test(userAgent)) {
        return "In Microsoft Edge, select the Install icon in the address bar, or choose Apps > Install this site as an app from the menu.";
    }
    if (/Chrome|Chromium/i.test(userAgent)) {
        return "In Chrome, select the Install icon in the address bar, or choose Install page as app from the menu.";
    }
    if (/Firefox/i.test(userAgent)) {
        return "Firefox desktop does not currently offer native PWA installation. Open this page in Chrome, Edge, or Safari to install it.";
    }
    if (/Safari/i.test(userAgent)) {
        return "In Safari on macOS, choose File > Add to Dock.";
    }

    return "Open this page in Chrome, Edge, or Safari, then choose Install from the browser menu.";
}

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
            toast.info("Install from your browser", {
                description: getBrowserInstallGuidance(userAgent, isIos),
                duration: 10000,
            });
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
