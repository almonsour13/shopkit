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
            decideSearchSync({ ...base, urlValue: "mug", previousUrlValue: "mug", search: "mug", debounced: "mug" }),
        ).toEqual({ type: "none" });
    });

    it("waits while the person is still typing", () => {
        expect(
            decideSearchSync({ ...base, search: "mu", debounced: "" }),
        ).toEqual({ type: "none" });
    });

    it("writes the text to the URL once it has settled", () => {
        expect(
            decideSearchSync({ ...base, search: " mug ", debounced: "mug" }),
        ).toEqual({ type: "write", value: "mug" });
    });

    it("shows a URL change made by a link in the box instead of writing the old text back", () => {
        // the sidebar link cleared ?q=mug while the box still said "mug"
        expect(
            decideSearchSync({
                urlValue: "",
                previousUrlValue: "mug",
                written: ["mug"],
                search: "mug",
                debounced: "mug",
            }),
        ).toEqual({ type: "adopt", value: "" });
    });

    it("adopts a different search from a link such as ?q=notebooks", () => {
        expect(
            decideSearchSync({
                urlValue: "notebooks",
                previousUrlValue: "",
                written: [],
                search: "",
                debounced: "",
            }),
        ).toEqual({ type: "adopt", value: "notebooks" });
    });

    it("does not mistake its own write for an outside change while typing continues", () => {
        // "mug" was written; the person already typed "mugs"; the URL now says "mug"
        expect(
            decideSearchSync({
                urlValue: "mug",
                previousUrlValue: "",
                written: ["mug"],
                search: "mugs",
                debounced: "mug",
            }),
        ).toEqual({ type: "none" });
    });

    it("never writes a stale debounced value after an outside change", () => {
        // after "adopt", the box is empty but the debounced text still says "mug"
        expect(
            decideSearchSync({
                urlValue: "",
                previousUrlValue: "",
                written: [],
                search: "",
                debounced: "mug",
            }),
        ).toEqual({ type: "none" });
    });
});
