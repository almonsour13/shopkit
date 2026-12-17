import { Providers } from "@/app/providers";
import "@/app/style.css";
import { APP_CONFIG } from "@/config/app-config";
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
            className={`${brandFont.variable} ${geistMono.variable} h-full bg-background antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
