import { APP_CONFIG } from "@/config/app-config";

export function GET() {
    const manifest = {
        id: "/admin",
        name: `${APP_CONFIG.name} Admin`,
        short_name: "Admin",
        description: `${APP_CONFIG.name} administration dashboard`,
        start_url: "/admin",
        scope: "/admin",
        display: "standalone",
        background_color: "#f8faf9",
        theme_color: "#287e63",
        icons: [
            {
                src: "/admin-app-icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/admin-app-icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };

    return Response.json(manifest, {
        headers: {
            "Content-Type": "application/manifest+json; charset=utf-8",
            "Cache-Control": "no-cache",
        },
    });
}
