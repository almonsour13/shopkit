import { z } from "zod";

export const orderStatusUpdateSchema = z.object({
    status: z.enum(["APPROVED", "REJECTED"]),
});
