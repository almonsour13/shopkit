// app-config.ts
import { STORE_INFO } from "@/shared/lib/store-info";

export const APP_CONFIG = {
    name: STORE_INFO.name,
    description:
        "Quality fishing equipment. Build your order and send it via Messenger.",
} as const;
