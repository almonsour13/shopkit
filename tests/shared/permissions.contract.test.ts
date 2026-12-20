import { describe, expect, it } from "vitest";

import {
    ALL_PERMISSION_KEYS,
    PERMISSIONS,
    SYSTEM_ROLES,
    hasPermission,
    normalizePermissions,
} from "@/shared/lib/permissions";

describe("permission helpers", () => {
    it("treats manage as including the matching view permission", () => {
        expect(hasPermission(["products.manage"], "products.view")).toBe(true);
        expect(hasPermission(["products.manage"], "products.manage")).toBe(true);
        expect(hasPermission(["products.view"], "products.manage")).toBe(false);
    });

    it("returns false without any granted permissions", () => {
        expect(hasPermission(null, "products.view")).toBe(false);
        expect(hasPermission([], "products.view")).toBe(false);
    });

    it("normalises unknown keys, implied views, and catalog order", () => {
        expect(
            normalizePermissions([
                "users.manage",
                "not.a.permission",
                "products.manage",
            ]),
        ).toEqual(["products.view", "products.manage", "users.view", "users.manage"]);
    });

    it("keeps every system role limited to known permissions", () => {
        for (const role of SYSTEM_ROLES) {
            expect(role.permissions.length).toBeGreaterThan(0);
            for (const key of role.permissions) {
                expect(ALL_PERMISSION_KEYS).toContain(key);
            }
        }
    });

    it("gives Super Admin everything and keeps Manager out of access control", () => {
        const superAdmin = SYSTEM_ROLES.find((role) => role.slug === "super-admin");
        const manager = SYSTEM_ROLES.find((role) => role.slug === "manager");

        expect(superAdmin?.permissions).toEqual(ALL_PERMISSION_KEYS);
        expect(manager?.permissions.some((key) => key.startsWith("users."))).toBe(false);
        expect(manager?.permissions.some((key) => key.startsWith("roles."))).toBe(false);
        expect(manager?.permissions.some((key) => key.startsWith("audit."))).toBe(false);
    });

    it("grants the audit log to Super Admin only among built-in roles", () => {
        const holders = SYSTEM_ROLES.filter((role) =>
            (role.permissions as readonly string[]).includes("audit.view"),
        ).map((role) => role.slug);

        expect(holders).toEqual(["super-admin"]);
    });

    it("keeps the catalog free of duplicate keys", () => {
        const keys = PERMISSIONS.map((permission) => permission.key);
        expect(new Set(keys).size).toBe(keys.length);
    });
});
