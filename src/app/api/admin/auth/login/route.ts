import {
    createAdminSession,
    setAdminSessionCookie,
} from "@/features/admin/auth/session";
import { adminLoginSchema } from "@/features/admin/auth/schema";
import { prisma } from "@/shared/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Enter a username and password.",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    try {
        const user = await prisma.user.findUnique({
            where: { username: parsed.data.username },
            select: { id: true, name: true, username: true, password: true, isAdmin: true },
        });

        if (!user || !user.isAdmin || !(await bcrypt.compare(parsed.data.password, user.password))) {
            return NextResponse.json(
                { error: "Invalid username or password." },
                { status: 401 },
            );
        }

        const token = await createAdminSession(user.id);
        const response = NextResponse.json({
            user: { id: user.id, name: user.name, username: user.username },
        });
        return setAdminSessionCookie(response, token);
    } catch (error) {
        console.error("POST /api/admin/auth/login:", error);
        return NextResponse.json(
            { error: "Unable to sign in right now." },
            { status: 500 },
        );
    }
}
