import { requireAdmin } from "@/features/auth/session";
import { changePasswordSchema } from "@/features/auth/schemas";
import { prisma } from "@/shared/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const admin = await requireAdmin();
    if (!admin) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid JSON body" },
            { status: 400 },
        );
    }

    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Check your password fields",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: admin.id },
            select: { password: true },
        });

        if (
            !user ||
            !(await bcrypt.compare(parsed.data.currentPassword, user.password))
        ) {
            return NextResponse.json(
                { message: "Current password is incorrect" },
                { status: 401 },
            );
        }

        await prisma.user.update({
            where: { id: admin.id },
            data: {
                password: await bcrypt.hash(parsed.data.newPassword, 12),
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("POST /api/auth/password:", error);
        return NextResponse.json(
            { message: "Unable to change your password" },
            { status: 500 },
        );
    }
}
