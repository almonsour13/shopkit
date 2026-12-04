import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { createAdminUserSchema } from "@/features/admin/users/schema";
import { prisma } from "@/shared/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function GET() {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;

    try {
        const users = await prisma.user.findMany({
            where: { isAdmin: true },
            select: { id: true, name: true, username: true, createdAt: true },
            orderBy: { name: "asc" },
        });
        return NextResponse.json({ items: users, currentUserId: access.user.id });
    } catch (error) {
        console.error("GET /api/admin/users:", error);
        return NextResponse.json({ error: "Unable to load admin accounts." }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = createAdminUserSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);

    try {
        const user = await prisma.user.create({
            data: {
                ...parsed.data,
                password: await bcrypt.hash(parsed.data.password, 12),
                isAdmin: true,
            },
            select: { id: true, name: true, username: true, createdAt: true },
        });
        return NextResponse.json(user, { status: 201 });
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "That username is already in use." },
                { status: 409 },
            );
        }
        console.error("POST /api/admin/users:", error);
        return NextResponse.json({ error: "Unable to create admin account." }, { status: 500 });
    }
}
