import { Providers } from "@/app/providers";
import "@/app/style.css";
import { APP_CONFIG } from "@/config/app-config";
import { SITE_URL } from "@/config/site-url";
import type { Metadata } from "next";

import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";

const brandFont = Plus_Jakarta_Sans({
    variable: "--font-brand",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    applicationName: APP_CONFIG.name,
    title: {
        default: APP_CONFIG.name,
        template: `%s | ${APP_CONFIG.name}`,
    },
    icons: {
        icon: "/logo-icon.svg",
    },
    description: APP_CONFIG.description,
    openGraph: {
        type: "website",
        siteName: APP_CONFIG.name,
        title: APP_CONFIG.name,
        description: APP_CONFIG.description,
    },
    twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${brandFont.variable} ${geistMono.variable} h-full bg-background antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
