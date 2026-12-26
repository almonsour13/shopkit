import bcrypt from "bcryptjs";
import { recordAudit } from "@/features/admin/audit-log/server";
import { createUserSchema } from "@/features/admin/users/schema";
import {
    getOwnerUsername,
    toAdminUser,
    userListSelect,
} from "@/features/admin/users/server";
import { requireAdminApi } from "@/features/auth/session";
import { Prisma } from "@/generated/prisma/client";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { prisma } from "@/server/infrastructure/prisma";

const isCode = (e: unknown, code: string) =>
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;

export async function GET() {
    const log = logger.child({ route: "GET /api/admin/users" });
    const access = await requireAdminApi();
    if (!access.ok) return access.response;

    try {
        const users = await prisma.user.findMany({
            select: userListSelect,
            orderBy: [{ isActive: "desc" }, { name: "asc" }],
        });

        const owner = getOwnerUsername();
        return json({ items: users.map((user) => toAdminUser(user, owner)) });
    } catch (e) {
        log.error("Failed to load users", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}

export async function POST(req: Request) {
    const log = logger.child({ route: "POST /api/admin/users" });
    const access = await requireAdminApi();
    if (!access.ok) return access.response;

    const parsed = createUserSchema.safeParse(
        await req.json().catch(() => null),
    );
    if (!parsed.success) {
        return json(
            {
                message: parsed.error.issues[0]?.message ?? "Invalid data",
                fieldErrors: parsed.error.flatten().fieldErrors,
            },
            400,
        );
    }
    const { name, username, password } = parsed.data;

    try {
        const existing = await prisma.user.findUnique({
            where: { username },
            select: { id: true },
        });
        if (existing) {
            return json({ message: "That username is already taken" }, 409);
        }

        const created = await prisma.user.create({
            data: {
                name,
                username,
                password: await bcrypt.hash(password, 12),
                isAdmin: true,
            },
            select: userListSelect,
        });

        await recordAudit(prisma, access.admin, {
            action: "user.created",
            entityType: "User",
            entityId: created.id,
            summary: `Created user ${created.name} (@${created.username})`,
        });

        log.info("User created", { userId: created.id, username: created.username });
        return json(toAdminUser(created), 201);
    } catch (e) {
        if (isCode(e, "P2002")) {
            return json({ message: "That username is already taken" }, 409);
        }
        log.error("Failed to create user", { error: e });
        return json({ message: "Something went wrong" }, 500);
    }
}
