import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// CHANGED: also mock writeFile for the local development fallback
const { putMock, writeFileMock } = vi.hoisted(() => ({
    putMock: vi.fn(),
    writeFileMock: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({ put: putMock }));
vi.mock("server-only", () => ({}));
// CHANGED: mock node:fs/promises so no real files are written
vi.mock("node:fs/promises", () => {
    const fs = { mkdir: vi.fn(), writeFile: writeFileMock };
    return { ...fs, default: fs };
});

import { MAX_IMAGE_BYTES, saveImage } from "@/server/infrastructure/storage";

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", undefined);
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("image storage", () => {
    // CHANGED: development now saves to public/uploads when no Blob token is set
    // (replaces the "uses public Blob storage in development" and
    // "fails closed ... in development" tests)
    it("saves to public/uploads in development without a Blob token", async () => {
        const image = new Uint8Array([1, 2, 3]);

        const result = await saveImage(image, "image/png");

        expect(MAX_IMAGE_BYTES).toBe(4 * 1024 * 1024);
        expect(putMock).not.toHaveBeenCalled();
        expect(writeFileMock).toHaveBeenCalledWith(
            expect.stringContaining("uploads"),
            image,
            { flag: "wx" },
        );
        expect(result.url).toMatch(/^\/uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/);
        expect(result.storageKey).toBe(result.url.slice(1));
    });

    it("fails closed when production Blob credentials are unavailable", async () => {
        vi.stubEnv("NODE_ENV", "production");

        await expect(
            saveImage(new Uint8Array([1, 2, 3]), "image/png"),
        ).rejects.toThrow("BLOB_READ_WRITE_TOKEN is not configured.");
        expect(putMock).not.toHaveBeenCalled();
    });

    it("uses public Blob storage in production and preserves the storage response", async () => {
        vi.stubEnv("NODE_ENV", "production");
        vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test-blob-token");
        putMock.mockResolvedValue({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            pathname: "uploads/2026/12/image.png",
        });

        const result = await saveImage(new Uint8Array([1, 2, 3]), "image/png");

        expect(putMock).toHaveBeenCalledWith(
            expect.stringMatching(/^uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/),
            Buffer.from([1, 2, 3]),
            {
                access: "public",
                contentType: "image/png",
                addRandomSuffix: false,
                allowOverwrite: false,
                token: "test-blob-token", // CHANGED: token is now passed explicitly to put()
            },
        );
        expect(result).toEqual({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            storageKey: "uploads/2026/12/image.png",
        });
    });
});
