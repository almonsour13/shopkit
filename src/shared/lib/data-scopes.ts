export type RecordScope = "ALL" | "OWN" | "NONE";
export type RoleDataScopes = { sales: RecordScope };
export const DEFAULT_ROLE_DATA_SCOPES: RoleDataScopes = { sales: "OWN" };
export const ALL_ROLE_DATA_SCOPES: RoleDataScopes = { sales: "ALL" };
export function normalizeRoleDataScopes(value: unknown): RoleDataScopes {
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ...DEFAULT_ROLE_DATA_SCOPES };
    const scope = (value as Record<string, unknown>).sales;
    return { sales: scope === "ALL" || scope === "NONE" || scope === "OWN" ? scope : "OWN" };
}
