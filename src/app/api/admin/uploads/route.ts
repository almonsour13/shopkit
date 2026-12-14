import { requireAdmin } from "@/features/auth/session";
import {
    ACCEPTED_IMAGE_TYPES,
    MAX_IMAGE_BYTES,
    matchesImageSignature,
    saveImage,
} from "@/shared/lib/storage";
import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json(
            { message: "Unauthorized" },
            { status: 401, headers: NO_STORE },
        );
    }

    let formData: FormData;
    try {
        formData = await request.formData();
    } catch {
        return NextResponse.json(
            { message: "Invalid upload request" },
            { status: 400, headers: NO_STORE },
        );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
        return NextResponse.json(
            { message: "Choose an image to upload" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
            { message: "Only JPG, PNG, and WebP images are supported" },
            { status: 400, headers: NO_STORE },
        );
    }

    if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json(
            { message: "Images must be 5MB or smaller" },
            { status: 400, headers: NO_STORE },
        );
    }

    try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (!matchesImageSignature(bytes, file.type)) {
            return NextResponse.json(
                { message: "The selected file is not a valid image" },
                { status: 400, headers: NO_STORE },
            );
        }

        const stored = await saveImage(bytes, file.type);
        return NextResponse.json(stored, { headers: NO_STORE });
    } catch (error) {
        console.error("[POST /api/admin/uploads]", error);
        return NextResponse.json(
            { message: "Failed to upload image" },
            { status: 500, headers: NO_STORE },
        );
    }
}
