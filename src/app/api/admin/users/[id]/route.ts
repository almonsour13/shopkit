import { requireAdminAccess } from "@/features/admin/auth/access";
import { invalidInput, isUniqueConstraintError } from "@/features/admin/api/responses";
import { updateAdminUserSchema } from "@/features/admin/users/schema";
import { prisma } from "@/shared/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

type UserRouteContext = RouteContext<"/api/admin/users/[id]">;

export async function PATCH(request: Request, { params }: UserRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    const parsed = updateAdminUserSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error);
    if (Object.keys(parsed.data).length === 0) {
        return NextResponse.json({ error: "Provide at least one field to update." }, { status: 400 });
    }

    try {
        const result = await prisma.user.updateMany({
            where: { id, isAdmin: true },
            data: {
                ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
                ...(parsed.data.username !== undefined ? { username: parsed.data.username } : {}),
                ...(parsed.data.password !== undefined
                    ? { password: await bcrypt.hash(parsed.data.password, 12) }
                    : {}),
            },
        });
        if (result.count === 0) {
            return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        if (isUniqueConstraintError(error)) {
            return NextResponse.json(
                { error: "That username is already in use." },
                { status: 409 },
            );
        }
        console.error("PATCH /api/admin/users/[id]:", error);
        return NextResponse.json({ error: "Unable to update admin account." }, { status: 500 });
    }
}

export async function DELETE(_request: Request, { params }: UserRouteContext) {
    const access = await requireAdminAccess();
    if ("response" in access) return access.response;
    const { id } = await params;
    if (id === access.user.id) {
        return NextResponse.json(
            { error: "You cannot remove your own admin account." },
            { status: 409 },
        );
    }

    try {
        const adminCount = await prisma.user.count({ where: { isAdmin: true } });
        if (adminCount <= 1) {
            return NextResponse.json(
                { error: "The last admin account cannot be removed." },
                { status: 409 },
            );
        }
        const result = await prisma.user.deleteMany({
            where: { id, isAdmin: true },
        });
        if (result.count === 0) {
            return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
        }
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("DELETE /api/admin/users/[id]:", error);
        return NextResponse.json({ error: "Unable to remove admin account." }, { status: 500 });
    }
}
