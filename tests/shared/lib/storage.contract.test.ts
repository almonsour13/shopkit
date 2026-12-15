import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { putMock } = vi.hoisted(() => ({
    putMock: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({ put: putMock }));
vi.mock("server-only", () => ({}));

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
    it("uses public Blob storage in development", async () => {
        vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test-blob-token");
        putMock.mockResolvedValue({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            pathname: "uploads/2026/12/image.png",
        });
        const image = new Uint8Array([1, 2, 3]);

        const result = await saveImage(image, "image/png");

        expect(MAX_IMAGE_BYTES).toBe(4 * 1024 * 1024);
        expect(putMock).toHaveBeenCalledWith(
            expect.stringMatching(/^uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/),
            Buffer.from(image),
            {
                access: "public",
                contentType: "image/png",
                addRandomSuffix: false,
                allowOverwrite: false,
            },
        );
        expect(result).toEqual({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            storageKey: "uploads/2026/12/image.png",
        });
    });

    it("fails closed when Blob credentials are unavailable in development", async () => {
        await expect(
            saveImage(new Uint8Array([1, 2, 3]), "image/png"),
        ).rejects.toThrow("BLOB_READ_WRITE_TOKEN is not configured.");
        expect(putMock).not.toHaveBeenCalled();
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
            },
        );
        expect(result).toEqual({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            storageKey: "uploads/2026/12/image.png",
        });
    });
});
