"use client";

import { Button } from "@/shared/components/ui/button";
import { Download, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type NavigatorWithPwa = Navigator & {
    standalone?: boolean;
    getInstalledRelatedApps?: () => Promise<{ platform: string }[]>;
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
    const [isStandalone, setIsStandalone] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        const nav = navigator as NavigatorWithPwa;
        const standaloneQuery = window.matchMedia("(display-mode: standalone)");
        const updateStandaloneState = () => {
            setIsStandalone(standaloneQuery.matches || nav.standalone === true);
        };
        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setInstallPrompt(event as InstallPromptEvent);
            // The browser only fires this when the app is not installed.
            setIsInstalled(false);
        };
        const handleAppInstalled = () => {
            setIsInstalled(true);
            setInstallPrompt(null);
        };

        updateStandaloneState();
        standaloneQuery.addEventListener("change", updateStandaloneState);
        window.addEventListener(
            "beforeinstallprompt",
            handleBeforeInstallPrompt,
        );
        window.addEventListener("appinstalled", handleAppInstalled);

        void nav
            .getInstalledRelatedApps?.()
            .then((apps) => {
                if (apps.some((app) => app.platform === "webapp")) {
                    setIsInstalled(true);
                }
            })
            .catch(() => {});

        if ("serviceWorker" in navigator) {
            void navigator.serviceWorker.register("/admin/sw.js", {
                scope: "/admin",
            });
        }

        return () => {
            standaloneQuery.removeEventListener(
                "change",
                updateStandaloneState,
            );
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt,
            );
            window.removeEventListener("appinstalled", handleAppInstalled);
        };
    }, []);

    // Already running inside the app: nothing to show.
    if (isStandalone) return null;

    const openApp = () => {
        const isAndroid = /Android/i.test(navigator.userAgent);
        // Desktop Chrome and Edge launch the installed app for this link type.
        if (!isAndroid) window.location.href = "web+adminapp://open";
        toast.info(
            isAndroid ? "Open from your home screen" : "Opening the app",
            {
                description: isAndroid
                    ? "Tap the Admin icon on your home screen or app list."
                    : "If nothing happens, open Admin from your desktop or app list.",
                duration: 10000,
            },
        );
    };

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

    const Icon = isInstalled ? ExternalLink : Download;

    return (
        <Button
            type="button"
            variant="ghost"
            size="2xl"
            className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
            onClick={isInstalled ? openApp : installApp}
        >
            <Icon data-icon="inline-start" aria-hidden="true" />
            {isInstalled ? "Open app" : "Install app"}
        </Button>
    );
}
