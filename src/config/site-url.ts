import "server-only";

const configuredUrl = process.env.SITE_URL;
const deploymentHost = process.env.VERCEL_URL;

export const SITE_URL = new URL(
    configuredUrl ??
        (deploymentHost
            ? `https://${deploymentHost}`
            : "http://localhost:3000"),
).origin;
