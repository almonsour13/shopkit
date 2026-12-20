import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { logger } from "@/server/infrastructure/logger";
import "server-only";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        logger.error("Database connection is not configured: DATABASE_URL is missing");
        throw new Error("DATABASE_URL is not set");
    }

    return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
