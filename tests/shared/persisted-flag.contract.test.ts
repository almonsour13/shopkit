import { afterEach, describe, expect, it, vi } from "vitest";

import { readStoredFlag, writeStoredFlag } from "@/shared/hooks/use-persisted-flag";

const stubStorage = (initial: Record<string, string> = {}) => {
    const data = { ...initial };
    const storage = {
        getItem: vi.fn((key: string) => data[key] ?? null),
        setItem: vi.fn((key: string, value: string) => {
            data[key] = value;
        }),
    };
    vi.stubGlobal("window", { localStorage: storage });
    return { data, storage };
};

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("persisted flag", () => {
    it("uses the fallback until something is saved", () => {
        stubStorage();
        expect(readStoredFlag("flag-fallback", true)).toBe(true);
        expect(readStoredFlag("flag-fallback", false)).toBe(false);
    });

    it("reads a saved value", () => {
        stubStorage({ "flag-saved-on": "1", "flag-saved-off": "0" });
        expect(readStoredFlag("flag-saved-on", false)).toBe(true);
        expect(readStoredFlag("flag-saved-off", true)).toBe(false);
    });

    it("saves 1 or 0 and reads the new value back", () => {
        const { data } = stubStorage();
        writeStoredFlag("flag-write", false);
        expect(data["flag-write"]).toBe("0");
        expect(readStoredFlag("flag-write", true)).toBe(false);

        writeStoredFlag("flag-write", true);
        expect(data["flag-write"]).toBe("1");
        expect(readStoredFlag("flag-write", false)).toBe(true);
    });

    it("keeps working for this visit when storage is blocked", () => {
        vi.stubGlobal("window", {
            localStorage: {
                getItem: () => {
                    throw new Error("blocked");
                },
                setItem: () => {
                    throw new Error("blocked");
                },
            },
        });

        expect(readStoredFlag("flag-blocked", true)).toBe(true);
        writeStoredFlag("flag-blocked", false);
        expect(readStoredFlag("flag-blocked", true)).toBe(false);
    });
});
