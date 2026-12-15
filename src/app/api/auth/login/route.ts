import bcrypt from "bcryptjs";
import { loginSchema } from "@/features/auth/schema";
import {
    clearLoginFailures,
    getLoginAttemptKey,
    getLoginRateLimit,
    recordLoginFailure,
} from "@/features/auth/login-rate-limit";
import {
    createAuthSession,
    setAuthSessionCookie,
} from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return json(
            { message: "Invalid JSON body." },
            { status: 400 },
        );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
        return json(
            {
                message: "Enter a username and password.",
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
        return json(
            { message: "Sign-in is not configured." },
            { status: 500 },
        );
    }

    const attemptKey = getLoginAttemptKey(request, parsed.data.username);
    const rateLimit = getLoginRateLimit(attemptKey);
    if (!rateLimit.allowed) {
        return json(
            { message: "Too many sign-in attempts. Try again later." },
            {
                status: 429,
                headers: {
                    "Cache-Control": "private, no-store",
                    "Retry-After": String(rateLimit.retryAfterSeconds),
                },
            },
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
                updatedAt: true,
            },
        });

        if (
            !user ||
            user.username !== adminUsername ||
            !(await bcrypt.compare(parsed.data.password, user.password))
        ) {
            recordLoginFailure(attemptKey);
            return json(
                { message: "Invalid username or password." },
                { status: 401 },
            );
        }

        clearLoginFailures(attemptKey);
        const token = await createAuthSession(user.id, user.updatedAt);
        const response = json({
            user: { id: user.id, name: user.name, username: user.username },
        });
        return setAuthSessionCookie(response, token);
    } catch (error) {
        console.error("POST /api/auth/login:", error);
        return json(
            { message: "Unable to sign in right now." },
            { status: 500 },
        );
    }
}
