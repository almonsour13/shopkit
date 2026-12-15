// app-config.ts
import { STORE_INFO } from "@/shared/lib/store-info";

export const APP_CONFIG = {
    name: STORE_INFO.name,
    description: STORE_INFO.description,
} as const;
