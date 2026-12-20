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
    sessionUserSelect,
    setAuthSessionCookie,
    toAuthUser,
} from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

export async function POST(request: Request) {
    const log = logger.child({ route: "POST /api/auth/login" });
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

    const attemptKey = getLoginAttemptKey(request, parsed.data.username);
    const rateLimit = getLoginRateLimit(attemptKey);
    if (!rateLimit.allowed) {
        log.warn("Sign-in rejected: too many attempts", {
            retryAfterSeconds: rateLimit.retryAfterSeconds,
        });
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
            select: { ...sessionUserSelect, password: true },
        });

        // Check the password even for deactivated accounts so the response
        // doesn't reveal which usernames exist.
        const passwordMatches = user
            ? await bcrypt.compare(parsed.data.password, user.password)
            : false;

        if (!user || !user.isAdmin || !passwordMatches) {
            recordLoginFailure(attemptKey);
            log.warn("Sign-in rejected: invalid credentials", {
                username: parsed.data.username,
            });
            return json(
                { message: "Invalid username or password." },
                { status: 401 },
            );
        }

        if (!user.isActive) {
            recordLoginFailure(attemptKey);
            return json(
                {
                    message:
                        "This account has been deactivated. Ask an administrator to reactivate it.",
                },
                { status: 403 },
            );
        }

        clearLoginFailures(attemptKey);
        await prisma.$executeRaw`UPDATE "User" SET "lastLoginAt" = NOW() WHERE "id" = ${user.id}`;
        const token = await createAuthSession(user.id, user.sessionVersion);
        const response = json({ user: toAuthUser(user) });
        log.info("Admin signed in", {
            adminId: user.id,
            username: user.username,
        });
        return setAuthSessionCookie(response, token);
    } catch (error) {
        log.error("Failed to sign in", { error });
        return json(
            { message: "Unable to sign in right now." },
            { status: 500 },
        );
    }
}
