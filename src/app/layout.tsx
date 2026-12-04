import type { Metadata } from "next";
import { Providers } from "@/shared/components/providers";
import "./globals.css";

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
    title: { default: "Ethan Fishing", template: "%s" },
    description:
        "Quality fishing equipment. Build your cart and order via Messenger.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${barlow.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
