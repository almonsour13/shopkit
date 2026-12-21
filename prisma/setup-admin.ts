import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import {
    PERMISSIONS,
    SUPER_ADMIN_ROLE_SLUG,
    SYSTEM_ROLES,
} from "../src/shared/lib/permissions";

const {
    DATABASE_URL,
    ADMIN_NAME = "Administrator",
    ADMIN_USERNAME,
    ADMIN_PASSWORD: ENV_ADMIN_PASSWORD,
    ADMIN_RESET_PASSWORD,
} = process.env;

if (!DATABASE_URL) throw new Error("DATABASE_URL is not defined.");

if (!ADMIN_USERNAME?.trim()) {
    throw new Error("ADMIN_USERNAME must be defined in .env.");
}

if (!ENV_ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD must be defined in .env.");
}

if (ENV_ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
}

const ADMIN_PASSWORD: string = ENV_ADMIN_PASSWORD;

const username = ADMIN_USERNAME.trim().toLowerCase();

if (username.length > 64) {
    throw new Error("ADMIN_USERNAME must be 64 characters or fewer.");
}

if (ADMIN_NAME.trim().length > 100) {
    throw new Error("ADMIN_NAME must be 100 characters or fewer.");
}

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: DATABASE_URL }),
});

async function ensureAccessControl() {
    for (const [index, permission] of PERMISSIONS.entries()) {
        await prisma.permission.upsert({
            where: { key: permission.key },
            update: {
                group: permission.group,
                label: permission.label,
                description: permission.description,
                sortOrder: index + 1,
            },
            create: {
                id: `perm_${permission.key.replace(".", "_")}`,
                key: permission.key,
                group: permission.group,
                label: permission.label,
                description: permission.description,
                sortOrder: index + 1,
            },
        });
    }

    for (const role of SYSTEM_ROLES) {
        const existing = await prisma.role.findUnique({
            where: { slug: role.slug },
            select: { id: true },
        });

        const savedRole = await prisma.role.upsert({
            where: { slug: role.slug },
            update: {
                name: role.name,
                description: role.description,
                isSystem: true,
            },
            create: {
                id: `role_${role.slug.replace(/-/g, "_")}`,
                slug: role.slug,
                name: role.name,
                description: role.description,
                isSystem: true,
                dataScopes: role.dataScopes,
            },
        });

        // Keep existing custom role assignments intact; Super Admin always
        // receives the complete current permission catalog.
        if (!existing || role.slug === SUPER_ADMIN_ROLE_SLUG) {
            await prisma.$transaction([
                prisma.rolePermission.deleteMany({
                    where: { roleId: savedRole.id },
                }),
                prisma.rolePermission.createMany({
                    data: role.permissions.map((key) => ({
                        roleId: savedRole.id,
                        permissionId: `perm_${key.replace(".", "_")}`,
                    })),
                    skipDuplicates: true,
                }),
            ]);
        }
    }
}

async function ensureSuperAdmin() {
    const role = await prisma.role.findUnique({
        where: { slug: SUPER_ADMIN_ROLE_SLUG },
        select: { id: true },
    });

    if (!role) {
        throw new Error("The Super Admin role could not be initialized.");
    }

    const existing = await prisma.user.findUnique({
        where: { username },
        select: { id: true },
    });

    const shouldResetPassword =
        !existing || ADMIN_RESET_PASSWORD === "true";

    // Keep create and update separate: Prisma validates every required field
    // in the upsert create branch even when the user already exists.
    const admin = existing
        ? await prisma.user.update({
              where: { username },
              data: {
                  name: ADMIN_NAME.trim() || "Administrator",
                  isAdmin: true,
                  isActive: true,
                  deactivatedAt: null,
                  roleId: role.id,
                  ...(shouldResetPassword
                      ? { password: await bcrypt.hash(ADMIN_PASSWORD, 12) }
                      : {}),
              },
              select: { username: true },
          })
        : await prisma.user.create({
              data: {
                  name: ADMIN_NAME.trim() || "Administrator",
                  username,
                  password: await bcrypt.hash(ADMIN_PASSWORD, 12),
                  isAdmin: true,
                  isActive: true,
                  roleId: role.id,
              },
              select: { username: true },
          });

    console.log(`Super Admin ready: ${admin.username}`);
    if (existing && !shouldResetPassword) {
        console.log(
            "Existing password preserved (set ADMIN_RESET_PASSWORD=true to replace it).",
        );
    }
}

async function main() {
    console.log("=== ShopKit admin setup ===");
    await ensureAccessControl();
    await ensureSuperAdmin();
    console.log("Admin setup completed. No demo store data was created.");
}

main()
    .catch((error) => {
        console.error("Admin setup failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
