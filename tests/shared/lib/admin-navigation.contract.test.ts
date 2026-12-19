import { describe, expect, it } from "vitest";

import {
    ADMIN_NAV_ITEMS,
    STORE_BANNER_NAV_ITEMS,
    isAdminNavItemActive,
} from "@/shared/lib/admin-navigation";

const activeLabels = (pathname: string) =>
    ADMIN_NAV_ITEMS.filter((item) => isAdminNavItemActive(pathname, item)).map(
        (item) => item.label,
    );

describe("admin navigation", () => {
    it("includes a top-level POS link to the POS page", () => {
        const pos = ADMIN_NAV_ITEMS.find((item) => item.label === "POS");

        expect(pos).toMatchObject({
            href: "/admin/pos",
            exact: true,
            hideInStoreBanner: true,
        });
    });

    it("highlights only POS on the POS page", () => {
        expect(activeLabels("/admin/pos")).toEqual(["POS"]);
    });

    it("hides POS from the storefront banner but keeps it in the admin sidebar", () => {
        expect(STORE_BANNER_NAV_ITEMS.some((item) => item.label === "POS")).toBe(
            false,
        );
        expect(ADMIN_NAV_ITEMS.some((item) => item.label === "POS")).toBe(true);
        expect(
            STORE_BANNER_NAV_ITEMS.some((item) => item.label === "Orders"),
        ).toBe(true);
    });

    it("keeps Orders active on the order list and detail pages", () => {
        expect(activeLabels("/admin/orders")).toEqual(["Orders"]);
        expect(activeLabels("/admin/orders/204")).toEqual(["Orders"]);
    });

    it("keeps Dashboard exact and section items active on nested routes", () => {
        expect(activeLabels("/admin")).toEqual(["Dashboard"]);
        expect(activeLabels("/admin/products/123")).toEqual(["Products"]);
    });

    it("shows the pending-order count on Orders only", () => {
        const withBadge = ADMIN_NAV_ITEMS.filter((item) => item.badge);

        expect(withBadge.map((item) => item.label)).toEqual(["Orders"]);
        expect(withBadge[0].badge).toBe("pendingOrders");
    });
});
