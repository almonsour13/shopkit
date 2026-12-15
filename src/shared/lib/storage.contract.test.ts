import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mkdirMock, putMock, writeFileMock } = vi.hoisted(() => ({
    mkdirMock: vi.fn(),
    putMock: vi.fn(),
    writeFileMock: vi.fn(),
}));

vi.mock("@vercel/blob", () => ({ put: putMock }));
vi.mock("node:fs/promises", () => ({
    mkdir: mkdirMock,
    writeFile: writeFileMock,
}));
vi.mock("server-only", () => ({}));

import { MAX_IMAGE_BYTES, saveImage } from "@/shared/lib/storage";

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("BLOB_READ_WRITE_TOKEN", undefined);
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("image storage", () => {
    it("keeps development uploads in the project public folder", async () => {
        const image = new Uint8Array([1, 2, 3]);

        const result = await saveImage(image, "image/png");

        expect(MAX_IMAGE_BYTES).toBe(4 * 1024 * 1024);
        expect(mkdirMock).toHaveBeenCalledWith(
            expect.stringMatching(/public\/uploads\/\d{4}\/\d{2}$/),
            { recursive: true },
        );
        expect(writeFileMock).toHaveBeenCalledWith(
            expect.stringMatching(/public\/uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/),
            image,
        );
        expect(result.url).toMatch(/^\/uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/);
        expect(result.storageKey).toMatch(/^\d{4}\/\d{2}\/[\w-]+\.png$/);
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
        expect(mkdirMock).not.toHaveBeenCalled();
        expect(writeFileMock).not.toHaveBeenCalled();
    });
});
