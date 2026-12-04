import Footer from "@/features/storefront/components/layout/footer";
import Header from "@/features/storefront/components/layout/header";

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <div className="flex-1">{children}</div>
            <Footer />
        </div>
    );
}
