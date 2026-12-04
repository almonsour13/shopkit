import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function invalidInput(error: ZodError) {
    return NextResponse.json(
        {
            error: "Please review the highlighted fields.",
            fieldErrors: error.flatten().fieldErrors,
        },
        { status: 400 },
    );
}

export function isUniqueConstraintError(error: unknown) {
    return (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
    );
}
