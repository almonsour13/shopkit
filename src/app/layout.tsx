import { Providers } from "@/app/providers";
import { APP_CONFIG } from "@/config/app-config";
import type { Metadata } from "next";
import "@/app/style.css";

import { Barlow, Geist_Mono } from "next/font/google";

const barlow = Barlow({
    variable: "--font-barlow",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"], // Barlow isn't a variable font, so weights are required
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: {
        default: APP_CONFIG.name,
        template: `%s | ${APP_CONFIG.name}`,
    },
    icons: {
        icon: "/image-placeholder-abstract.svg",
    },
    description: APP_CONFIG.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${barlow.variable} ${geistMono.variable} h-full bg-background antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
