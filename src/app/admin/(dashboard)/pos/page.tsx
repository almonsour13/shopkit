import { PosPage } from "@/features/admin/pos";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "POS",
    robots: { index: false, follow: false },
};

export default function Page() {
    return <PosPage />;
}
