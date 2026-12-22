import { SaleActionError, applySaleAction } from "@/features/admin/sales/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
import { logger } from "@/server/infrastructure/logger";
import { canAccessOwnedRecord } from "@/server/infrastructure/record-scope";
import { prisma } from "@/server/infrastructure/prisma";
import { z } from "zod";

const actionSchema = z.discriminatedUnion("action", [
    z.object({
        action: z.literal("VOID"),
        reason: z
            .string({ error: "Enter a reason for voiding this sale" })
            .trim()
            .min(1, "Enter a reason for voiding this sale")
            .max(300),
    }),
    z.object({ action: z.literal("RETURN") }),
]);

export async function POST(request: Request, { params }: { params: Promise<{ number: string }> }) {
    const log = logger.child({ route: "POST /api/admin/sales/:number/actions" });
    const access = await requirePermission("sales.manage");
    if (!access.ok) return access.response;
    const number = Number((await params).number);
    if (!Number.isInteger(number) || number < 1 || number > 2_147_483_647) {
        return json({ message: "Sale not found" }, 404);
    }
    const parsed = actionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return json({ message: parsed.error.issues[0]?.message ?? "Invalid sale action" }, 400);
    }
    try {
        const existing = await prisma.order.findFirst({ where: { number }, select: { createdById: true, reviewedById: true } });
        if (!existing || !canAccessOwnedRecord(access.admin, existing.createdById, existing.reviewedById)) return json({ message: "Sale not found" }, 404);
        const sale = await applySaleAction(
            number,
            parsed.data.action,
            access.admin,
            parsed.data.action === "VOID" ? parsed.data.reason : undefined,
        );
        log.info("Sale action applied", {
            saleNumber: sale.number,
            action: parsed.data.action,
            status: sale.status,
        });
        return json(sale);
    } catch (error) {
        if (error instanceof SaleActionError) {
            log.warn("Sale action rejected", {
                saleNumber: number,
                action: parsed.data.action,
                reason: error.message,
            });
            return json({ message: error.message }, error.status);
        }
        log.error("Failed to apply sale action", {
            error,
            saleNumber: number,
            action: parsed.data.action,
        });
        return json({ message: "Unable to update this sale" }, 500);
    }
}
