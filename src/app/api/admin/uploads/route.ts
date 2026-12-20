import { requirePermission } from "@/features/auth/session";
import {
    ACCEPTED_IMAGE_TYPES,
    MAX_IMAGE_BYTES,
    matchesImageSignature,
    saveImage,
} from "@/server/infrastructure/storage";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/admin/uploads" });
    const access = await requirePermission("products.manage");
    if (!access.ok) return access.response;

    let formData: FormData;
    try {
        formData = await request.formData();
    } catch {
        return json(
            { message: "Invalid upload request" },
            { status: 400, headers: NO_STORE },
        );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
        return json(
            { message: "Choose an image to upload" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return json(
            { message: "Only JPG, PNG, and WebP images are supported" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (file.size > MAX_IMAGE_BYTES) {
        return json(
            { message: "Images must be 4MB or smaller" },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!matchesImageSignature(bytes, file.type)) {
            return json(
                { message: "The selected file is not a valid image" },
                { status: 400, headers: NO_STORE },
            );
        }

        const stored = await saveImage(bytes, file.type);
        log.info("Image uploaded", { storageKey: stored.storageKey });
        return json(stored, { headers: NO_STORE });
    } catch (error) {
        log.error("Failed to upload image", {
            error,
            fileType: file.type,
            fileSize: file.size,
        });
        return json(
            { message: "Failed to upload image" },
            { status: 500, headers: NO_STORE },
        );
    }
}
