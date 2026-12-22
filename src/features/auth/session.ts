import "server-only";

import type { AuthUser, CurrentAdmin } from "@/features/auth/types";
import type { Prisma } from "@/generated/prisma/client";
import { ALL_ROLE_DATA_SCOPES, normalizeRoleDataScopes } from "@/shared/lib/data-scopes";
import { json } from "@/server/infrastructure/http";
import { prisma } from "@/server/infrastructure/prisma";
import {
    ALL_PERMISSION_KEYS,
    PERMISSION_DENIED_MESSAGE,
    SUPER_ADMIN_ROLE_SLUG,
    hasPermission,
    normalizePermissions,
    type PermissionKey,
} from "@/shared/lib/permissions";
import { jwtVerify, SignJWT } from "jose";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

const COOKIE_NAME = "shopkit_auth_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12;

// One select shared by the session check and the login route, so both build
// the user payload from exactly the same data.
export const sessionUserSelect = {
    id: true,
    name: true,
    username: true,
    isAdmin: true,
    isActive: true,
    sessionVersion: true,
    createdAt: true,
    updatedAt: true,
    role: {
        select: {
            id: true,
            slug: true,
            name: true,
            dataScopes: true,
            permissions: {
                select: { permission: { select: { key: true } } },
            },
        },
    },
} satisfies Prisma.UserSelect;

export type SessionUserRecord = Prisma.UserGetPayload<{
    select: typeof sessionUserSelect;
}>;

export function toAuthUser(user: SessionUserRecord): AuthUser {
    const role = user.role
        ? { id: user.role.id, slug: user.role.slug, name: user.role.name }
        : null;
    const isSuperAdmin = role?.slug === SUPER_ADMIN_ROLE_SLUG;
    const granted =
        user.role?.permissions.map(({ permission }) => permission.key) ?? [];

    return {
        id: user.id,
        name: user.name,
        username: user.username,
        role,
        isSuperAdmin,
        permissions: isSuperAdmin
            ? [...ALL_PERMISSION_KEYS]
            : normalizePermissions(granted),
        dataScopes: isSuperAdmin ? { ...ALL_ROLE_DATA_SCOPES } : normalizeRoleDataScopes(user.role?.dataScopes),
    };
}

function getSessionKey() {
    const secret = process.env.AUTH_SESSION_SECRET;
    if (!secret || new TextEncoder().encode(secret).length < 32) {
        throw new Error(
            "AUTH_SESSION_SECRET must be set to at least 32 characters.",
        );
    }
    return new TextEncoder().encode(secret);
}

export async function createAuthSession(userId: string, sessionVersion: number) {
    return new SignJWT({
        role: "ADMIN",
        authVersion: sessionVersion,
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

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
    const token = (await cookies()).get(COOKIE_NAME)?.value;
    if (!token) return null;

    const key = getSessionKey();
    let subject: string;
    let authVersion: string | number;
    try {
        const { payload } = await jwtVerify(token, key, {
            algorithms: ["HS256"],
        });
        if (
            payload.role !== "ADMIN" ||
            typeof payload.sub !== "string" ||
            (typeof payload.authVersion !== "string" &&
                typeof payload.authVersion !== "number")
        ) {
            return null;
        }
        subject = payload.sub;
        authVersion = payload.authVersion;
    } catch {
        return null;
    }

    const admin = await prisma.user.findUnique({
        where: { id: subject },
        select: sessionUserSelect,
    });

    // Deactivated accounts lose access immediately, even with a valid token.
    if (!admin || !admin.isAdmin || !admin.isActive) return null;

    // New sessions carry sessionVersion; tokens issued before RBAC carry the
    // account's updatedAt timestamp and stay valid until the account changes.
    const versionMatches =
        typeof authVersion === "number"
            ? admin.sessionVersion === authVersion
            : admin.updatedAt.toISOString() === authVersion;
    if (!versionMatches) return null;

    return { ...toAuthUser(admin), createdAt: admin.createdAt };
}

export async function requireAdmin() {
    await io();
    return getCurrentAdmin();
}

type PermissionCheck =
    | { ok: true; admin: CurrentAdmin }
    | { ok: false; response: NextResponse };

// API route guard: 401 when signed out, 403 when the role lacks the permission.
export async function requirePermission(
    permission: PermissionKey,
): Promise<PermissionCheck> {
    const admin = await requireAdmin();
    if (!admin) {
        return { ok: false, response: json({ message: "Unauthorized" }, 401) };
    }
    if (!hasPermission(admin.permissions, permission)) {
        return {
            ok: false,
            response: json({ message: PERMISSION_DENIED_MESSAGE }, 403),
        };
    }
    return { ok: true, admin };
}

// Page guard: redirects when signed out, returns null when the role lacks the
// permission so the page can render the access-denied state.
export async function requirePagePermission(
    permission: PermissionKey,
): Promise<CurrentAdmin | null> {
    // Pages already run under the dashboard layout's session check, so read
    // the cookie directly like the existing account page does.
    const admin = await getCurrentAdmin();
    if (!admin) redirect("/login");
    return hasPermission(admin.permissions, permission) ? admin : null;
}
