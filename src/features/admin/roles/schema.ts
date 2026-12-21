import { isPermissionKey, type PermissionKey } from "@/shared/lib/permissions";
import { z } from "zod";

const permissionKeySchema = z.custom<PermissionKey>(
    (value) => typeof value === "string" && isPermissionKey(value),
    { message: "Unknown permission" },
);

export const roleSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Enter a role name")
        .max(100, "Use 100 characters or fewer"),
    description: z
        .string()
        .trim()
        .max(255, "Use 255 characters or fewer")
        .optional(),
    permissions: z
        .array(permissionKeySchema)
        .min(1, "Choose at least one permission"),
    dataScopes: z.object({ sales: z.enum(["ALL", "OWN", "NONE"]).default("OWN") }).default({ sales: "OWN" }),
});

export type RoleFormValues = z.input<typeof roleSchema>;

export type RolePayload = {
    name: string;
    description: string | null;
    permissions: PermissionKey[];
    dataScopes: { sales: "ALL" | "OWN" | "NONE" };
};
