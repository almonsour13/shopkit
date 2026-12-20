import { SaleActionError, applySaleAction } from "@/features/admin/sales/server";
import { requirePermission } from "@/features/auth/session";
import { json } from "@/server/infrastructure/http";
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
        return json(await applySaleAction(
            number,
            parsed.data.action,
            access.admin.id,
            parsed.data.action === "VOID" ? parsed.data.reason : undefined,
        ));
    } catch (error) {
        if (error instanceof SaleActionError) return json({ message: error.message }, error.status);
        console.error("[POST /api/admin/sales/:number/actions]", error);
        return json({ message: "Unable to update this sale" }, 500);
    }
}
