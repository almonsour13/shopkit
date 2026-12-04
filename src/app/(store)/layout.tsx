import StoreFooter from "@/layouts/store/store-footer";
import StoreHeader from "@/layouts/store/store-header";

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="min-h-screen flex flex-col">
            <StoreHeader />
            <div className="flex-1">{children}</div>
            <StoreFooter />
        </div>
    );
}
