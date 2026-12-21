import { describe, expect, it } from "vitest";

import { decideSearchSync } from "@/shared/hooks/use-url-search";

const base = {
    urlValue: "",
    previousUrlValue: "",
    written: [] as string[],
    search: "",
    debounced: "",
};

describe("search box and URL stay in step", () => {
    it("does nothing when the box and the URL already agree", () => {
        expect(decideSearchSync(base)).toEqual({ type: "none" });
        expect(
            decideSearchSync({ ...base, urlValue: "rod", previousUrlValue: "rod", search: "rod", debounced: "rod" }),
        ).toEqual({ type: "none" });
    });

    it("waits while the person is still typing", () => {
        expect(
            decideSearchSync({ ...base, search: "ro", debounced: "" }),
        ).toEqual({ type: "none" });
    });

    it("writes the text to the URL once it has settled", () => {
        expect(
            decideSearchSync({ ...base, search: " rod ", debounced: "rod" }),
        ).toEqual({ type: "write", value: "rod" });
    });

    it("shows a URL change made by a link in the box instead of writing the old text back", () => {
        // the sidebar link cleared ?q=rod while the box still said "rod"
        expect(
            decideSearchSync({
                urlValue: "",
                previousUrlValue: "rod",
                written: ["rod"],
                search: "rod",
                debounced: "rod",
            }),
        ).toEqual({ type: "adopt", value: "" });
    });

    it("adopts a different search from a link such as ?q=hooks", () => {
        expect(
            decideSearchSync({
                urlValue: "hooks",
                previousUrlValue: "",
                written: [],
                search: "",
                debounced: "",
            }),
        ).toEqual({ type: "adopt", value: "hooks" });
    });

    it("does not mistake its own write for an outside change while typing continues", () => {
        // "rod" was written; the person already typed "rods"; the URL now says "rod"
        expect(
            decideSearchSync({
                urlValue: "rod",
                previousUrlValue: "",
                written: ["rod"],
                search: "rods",
                debounced: "rod",
            }),
        ).toEqual({ type: "none" });
    });

    it("never writes a stale debounced value after an outside change", () => {
        // after "adopt", the box is empty but the debounced text still says "rod"
        expect(
            decideSearchSync({
                urlValue: "",
                previousUrlValue: "",
                written: [],
                search: "",
                debounced: "rod",
            }),
        ).toEqual({ type: "none" });
    });
});
