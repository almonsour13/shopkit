import { requireAdmin } from "@/features/auth/session";
import {
    ACCEPTED_IMAGE_TYPES,
    MAX_IMAGE_BYTES,
    matchesImageSignature,
    saveImage,
} from "@/server/infrastructure/storage";
import { json } from "@/server/infrastructure/http";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
    const admin = await requireAdmin();
    if (!admin) {
        return json(
            { error: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let formData: FormData;
    try {
        formData = await request.formData();
    } catch {
        return json(
            { error: "Invalid upload request" },
            { status: 400, headers: NO_STORE },
        );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
        return json(
            { error: "Choose an image to upload" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return json(
            { error: "Only JPG, PNG, and WebP images are supported" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (file.size > MAX_IMAGE_BYTES) {
        return json(
            { error: "Images must be 4MB or smaller" },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!matchesImageSignature(bytes, file.type)) {
            return json(
                { error: "The selected file is not a valid image" },
                { status: 400, headers: NO_STORE },
            );
        }

        const stored = await saveImage(bytes, file.type);
        return json(stored, { headers: NO_STORE });
    } catch (error) {
        console.error("[POST /api/admin/uploads]", error);
        return json(
            { error: "Failed to upload image" },
            { status: 500, headers: NO_STORE },
        );
    }
}
