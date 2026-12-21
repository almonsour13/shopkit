import { describe, expect, it } from "vitest";
import { parsePagination } from "@/shared/lib/pagination";
import { escapeLikePattern } from "@/shared/lib/search";

const parse = (query: string, options?: Parameters<typeof parsePagination>[1]) =>
    parsePagination(new URLSearchParams(query), options);

describe("parsePagination", () => {
    it("uses the defaults when nothing is sent", () => {
        expect(parse("", { defaultLimit: 12 })).toEqual({ page: 1, limit: 12, skip: 0 });
    });

    it.each(["0", "-1", "-50", "abc", "", "NaN", "Infinity"])(
        "treats limit=%s as the default instead of a tiny page",
        (limit) => {
            expect(parse(`limit=${limit}`, { defaultLimit: 12 }).limit).toBe(12);
        },
    );

    it("keeps valid values and caps the limit", () => {
        expect(parse("page=3&limit=20")).toEqual({ page: 3, limit: 20, skip: 40 });
        expect(parse("limit=5000", { maxLimit: 48 }).limit).toBe(48);
        expect(parse("limit=7.9").limit).toBe(7);
    });

    it.each(["0", "-3", "abc"])("falls back to page 1 for page=%s", (page) => {
        expect(parse(`page=${page}`).page).toBe(1);
    });

    it("caps an absurd page number", () => {
        expect(parse("page=99999999").page).toBe(10_000);
    });
});

describe("escapeLikePattern", () => {
    it("escapes the wildcard characters so they are searched literally", () => {
        expect(escapeLikePattern("100%")).toBe("100\\%");
        expect(escapeLikePattern("a_b")).toBe("a\\_b");
        expect(escapeLikePattern("back\\slash")).toBe("back\\\\slash");
    });

    it("leaves ordinary text alone", () => {
        expect(escapeLikePattern("Canvas backpack 2.4m")).toBe("Canvas backpack 2.4m");
    });
});
