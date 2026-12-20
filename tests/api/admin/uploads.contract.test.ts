import { beforeEach, describe, expect, it, vi } from "vitest";

const { requirePermissionMock, saveImageMock, signatureMock } = vi.hoisted(() => ({
    requirePermissionMock: vi.fn(),
    saveImageMock: vi.fn(),
    signatureMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/auth/session", () => ({
    requirePermission: requirePermissionMock,
}));
vi.mock("@/server/infrastructure/storage", () => ({
    ACCEPTED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp"],
    MAX_IMAGE_BYTES: 4 * 1024 * 1024,
    matchesImageSignature: signatureMock,
    saveImage: saveImageMock,
}));

import { POST } from "@/app/api/admin/uploads/route";

const requestWithFile = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return new Request("http://localhost/api/admin/uploads", {
        method: "POST",
        body: formData,
    });
};

describe("POST /api/admin/uploads", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    it("rejects unauthenticated uploads before accessing storage", async () => {
        requirePermissionMock.mockResolvedValue({ ok: false, response: Response.json({ message: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "private, no-store" } }) });

        const response = await POST(
            new Request("http://localhost/api/admin/uploads", {
                method: "POST",
                body: new FormData(),
            }),
        );

        expect(response.status).toBe(401);
        await expect(response.json()).resolves.toEqual({ message: "Unauthorized" });
        expect(saveImageMock).not.toHaveBeenCalled();
    });

    it("stores a valid image for an authenticated admin", async () => {
        requirePermissionMock.mockResolvedValue({ ok: true, admin: { id: "admin-1" } });
        signatureMock.mockReturnValue(true);
        saveImageMock.mockResolvedValue({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            storageKey: "uploads/2026/12/image.png",
        });
        const file = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], "image.png", {
            type: "image/png",
        });

        const response = await POST(requestWithFile(file));

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            url: "https://store.public.blob.vercel-storage.com/uploads/image.png",
            storageKey: "uploads/2026/12/image.png",
        });
        expect(signatureMock).toHaveBeenCalledWith(
            new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
            "image/png",
        );
        expect(saveImageMock).toHaveBeenCalledOnce();
    });

    it("rejects invalid image bytes without storing them", async () => {
        requirePermissionMock.mockResolvedValue({ ok: true, admin: { id: "admin-1" } });
        signatureMock.mockReturnValue(false);
        const file = new File(["not an image"], "image.png", {
            type: "image/png",
        });

        const response = await POST(requestWithFile(file));

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({
            message: "The selected file is not a valid image",
        });
        expect(saveImageMock).not.toHaveBeenCalled();
    });
});
