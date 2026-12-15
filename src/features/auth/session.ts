import "server-only";

import { prisma } from "@/server/infrastructure/prisma";
import { jwtVerify, SignJWT } from "jose";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "ethan_auth_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12;

function getSessionKey() {
    const secret = process.env.AUTH_SESSION_SECRET;
    if (!secret || new TextEncoder().encode(secret).length < 32) {
        throw new Error(
            "AUTH_SESSION_SECRET must be set to at least 32 characters.",
        );
    }
    return new TextEncoder().encode(secret);
}

export async function createAuthSession(userId: string, authVersion: Date) {
    return new SignJWT({
        role: "ADMIN",
        authVersion: authVersion.toISOString(),
    })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
        .sign(getSessionKey());
}

export function setAuthSessionCookie(response: NextResponse, token: string) {
    response.cookies.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: SESSION_DURATION_SECONDS,
    });
    return response;
}

export function clearAuthSessionCookie(response: NextResponse) {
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

    const adminUsername = process.env.ADMIN_USERNAME?.trim();
    if (!adminUsername) {
        throw new Error("ADMIN_USERNAME must be configured.");
    }

    const key = getSessionKey();
    let subject: string;
    let authVersion: string;
    try {
        const { payload } = await jwtVerify(token, key, {
            algorithms: ["HS256"],
        });
        if (
            payload.role !== "ADMIN" ||
            typeof payload.sub !== "string" ||
            typeof payload.authVersion !== "string"
        ) {
            return null;
        }
        subject = payload.sub;
        authVersion = payload.authVersion;
    } catch {
        return null;
    }

    const admin = await prisma.user.findFirst({
        where: { id: subject, username: adminUsername },
        select: {
            id: true,
            name: true,
            username: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!admin || admin.updatedAt.toISOString() !== authVersion) return null;

    return {
        id: admin.id,
        name: admin.name,
        username: admin.username,
        createdAt: admin.createdAt,
    };
}

export async function requireAdmin() {
    await io();
    return getCurrentAdmin();
}
