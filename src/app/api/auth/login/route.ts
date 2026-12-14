import { loginSchema } from "@/features/auth/schemas";
import {
    createAuthSession,
    setAuthSessionCookie,
} from "@/features/auth/session";
import { prisma } from "@/shared/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { message: "Invalid JSON body." },
            { status: 400 },
        );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            {
                error: "Enter a username and password.",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            { status: 400 },
        );
    }

    const adminUsername = process.env.ADMIN_USERNAME?.trim();
    if (!adminUsername) {
        console.error(
            "POST /api/auth/login: ADMIN_USERNAME is not configured.",
        );
        return NextResponse.json(
            { message: "Sign-in is not configured." },
            { status: 500 },
        );
    }

    try {
        const user = await prisma.user.findUnique({
            where: { username: parsed.data.username },
            select: {
                id: true,
                name: true,
                username: true,
                password: true,
            },
        });

        if (
            !user ||
            user.username !== adminUsername ||
            !(await bcrypt.compare(parsed.data.password, user.password))
        ) {
            return NextResponse.json(
                { message: "Invalid username or password." },
                { status: 401 },
            );
        }

        const token = await createAuthSession(user.id);
        const response = NextResponse.json({
            user: { id: user.id, name: user.name, username: user.username },
        });
        return setAuthSessionCookie(response, token);
    } catch (error) {
        console.error("POST /api/auth/login:", error);
        return NextResponse.json(
            { message: "Unable to sign in right now." },
            { status: 500 },
        );
    }
}
