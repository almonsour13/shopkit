import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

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

async function ensureAdmin() {
    const existing = await prisma.user.findUnique({
        where: { username },
        select: { id: true },
    });
    const shouldResetPassword = !existing || ADMIN_RESET_PASSWORD === "true";
    const password = shouldResetPassword
        ? await bcrypt.hash(ADMIN_PASSWORD, 12)
        : undefined;

    const admin = await prisma.user.upsert({
        where: { username },
        update: {
            name: ADMIN_NAME.trim() || "Administrator",
            isAdmin: true,
            isActive: true,
            deactivatedAt: null,
            ...(password ? { password } : {}),
        },
        create: {
            name: ADMIN_NAME.trim() || "Administrator",
            username,
            password: password!,
            isAdmin: true,
            isActive: true,
        },
        select: { username: true },
    });

    console.log(`Admin ready: ${admin.username}`);
    if (existing && !password) {
        console.log(
            "Existing password preserved (set ADMIN_RESET_PASSWORD=true to replace it).",
        );
    }
}

async function main() {
    console.log("=== ShopKit admin setup ===");
    await ensureAdmin();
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
