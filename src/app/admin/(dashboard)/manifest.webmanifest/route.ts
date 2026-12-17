import { APP_CONFIG } from "@/config/app-config";

export function GET(request: Request) {
    const url = new URL(request.url);
    const host =
        request.headers.get("x-forwarded-host") ??
        request.headers.get("host") ??
        url.host;
    const protocol =
        request.headers.get("x-forwarded-proto") ??
        url.protocol.replace(":", "");
    const origin = `${protocol}://${host}`;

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
        related_applications: [
            {
                platform: "webapp",
                url: `${origin}${url.pathname}`, // this manifest's own URL
                id: `${origin}/admin`,
            },
        ],
        protocol_handlers: [
            { protocol: "web+adminapp", url: "/admin?launch=%s" },
        ],
    };

    return Response.json(manifest, {
        headers: {
            "Content-Type": "application/manifest+json; charset=utf-8",
            "Cache-Control": "no-cache",
        },
    });
}
