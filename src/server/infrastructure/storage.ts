import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import "server-only";

const EXTENSIONS: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

export const ACCEPTED_IMAGE_TYPES = Object.keys(EXTENSIONS);
// Leave room for multipart overhead under Vercel's 4.5 MB function body limit.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const hasByteSignature = (bytes: Uint8Array, signature: number[], offset = 0) =>
    signature.every((byte, i) => bytes[offset + i] === byte);

/** file.type comes from the client, so check the real file signature too. */
export function matchesImageSignature(bytes: Uint8Array, type: string) {
    switch (type) {
        case "image/jpeg":
            return hasByteSignature(bytes, [0xff, 0xd8, 0xff]);
        case "image/png":
            return hasByteSignature(bytes, [0x89, 0x50, 0x4e, 0x47]);
        case "image/webp":
            return (
                hasByteSignature(bytes, [0x52, 0x49, 0x46, 0x46]) && // "RIFF"
                hasByteSignature(bytes, [0x57, 0x45, 0x42, 0x50], 8) // "WEBP"
            );
        default:
            return false;
    }
}

/** Development only: serverless hosts can't persist files in public/. */
async function saveLocally(bytes: Uint8Array, key: string) {
    const filePath = path.join(process.cwd(), "public", "uploads", key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, bytes, { flag: "wx" });

    return { url: `/uploads/${key}`, storageKey: `uploads/${key}` };
}

export async function saveImage(bytes: Uint8Array, type: string) {
    const now = new Date();
    const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
    const name = `${randomUUID()}.${EXTENSIONS[type]}`;
    const storageKey = `${folder}/${name}`;

    if (process.env.NODE_ENV === "development") {
        return saveLocally(bytes, storageKey);
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
        throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
    }

    const blob = await put(`uploads/${storageKey}`, Buffer.from(bytes), {
        access: "public",
        contentType: type,
        addRandomSuffix: false,
        allowOverwrite: false,
        // Without this, VERCEL_OIDC_TOKEN + BLOB_STORE_ID take precedence.
        token,
    });

    return { url: blob.url, storageKey: blob.pathname };
}
