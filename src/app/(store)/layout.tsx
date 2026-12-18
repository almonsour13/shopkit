import { AuthenticatedStoreBanner } from "@/features/auth";
import StoreFooter from "@/layouts/store/store-footer";
import StoreHeader from "@/layouts/store/store-header";

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <a
                href="#main-content"
                className="sr-only rounded-md bg-background px-4 py-2 text-sm font-medium shadow ring-2 ring-ring focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
            >
                Skip to content
            </a>
            <AuthenticatedStoreBanner />
            <StoreHeader />
            <main id="main-content" className="flex-1">
                {children}
            </main>
            <StoreFooter />
        </div>
    );
}
