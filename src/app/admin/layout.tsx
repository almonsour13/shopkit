import { APP_CONFIG } from "@/config/app-config";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: {
        default: "Admin",
        template: `%s | ${APP_CONFIG.name}`,
    },
    description: `Manage the ${APP_CONFIG.name} catalog, orders, and inventory.`,
    robots: {
        index: false,
        follow: false,
    },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
    return children;
}
