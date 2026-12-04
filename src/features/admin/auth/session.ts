import "server-only";

import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";

const COOKIE_NAME = "ethan_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12;

function getSessionKey() {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret || new TextEncoder().encode(secret).length < 32) {
        throw new Error(
            "ADMIN_SESSION_SECRET must be set to at least 32 characters.",
        );
    }
    return new TextEncoder().encode(secret);
}

export async function createAdminSession(userId: string) {
    return new SignJWT({ role: "ADMIN" })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
        .sign(getSessionKey());
}

export function setAdminSessionCookie(
    response: NextResponse,
    token: string,
) {
    response.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: SESSION_DURATION_SECONDS,
    });
    return response;
}

export function clearAdminSessionCookie(response: NextResponse) {
    response.cookies.set(COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
    });
    return response;
}

export async function getCurrentAdmin() {
    const token = (await cookies()).get(COOKIE_NAME)?.value;
    if (!token) return null;

    let subject: string;
    try {
        const { payload } = await jwtVerify(token, getSessionKey(), {
            algorithms: ["HS256"],
        });
        if (payload.role !== "ADMIN" || typeof payload.sub !== "string") {
            return null;
        }
        subject = payload.sub;
    } catch {
        return null;
    }

    return prisma.user.findFirst({
        where: { id: subject, isAdmin: true },
        select: { id: true, name: true, username: true },
    });
}
