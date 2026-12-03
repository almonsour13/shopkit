import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            {children}
            <Footer />
        </div>
    );
}
