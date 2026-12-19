import { afterEach, describe, expect, it, vi } from "vitest";

import { copyText } from "@/shared/lib/clipboard";

const makeField = () => ({
    value: "",
    style: {} as Record<string, string>,
    setAttribute: vi.fn(),
    focus: vi.fn(),
    select: vi.fn(),
    setSelectionRange: vi.fn(),
    remove: vi.fn(),
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("copyText", () => {
    it("uses the clipboard API when the page is allowed to", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        vi.stubGlobal("window", { isSecureContext: true });
        vi.stubGlobal("navigator", { clipboard: { writeText } });

        await expect(copyText("hello")).resolves.toBe(true);
        expect(writeText).toHaveBeenCalledWith("hello");
    });

    it("falls back to the copy command when the clipboard API is refused", async () => {
        const field = makeField();
        const body = { appendChild: vi.fn() };
        const execCommand = vi.fn().mockReturnValue(true);
        vi.stubGlobal("window", { isSecureContext: true });
        vi.stubGlobal("navigator", {
            clipboard: {
                writeText: vi.fn().mockRejectedValue(new Error("not focused")),
            },
        });
        vi.stubGlobal("document", {
            activeElement: null,
            body,
            createElement: () => field,
            execCommand,
        });

        await expect(copyText("order message")).resolves.toBe(true);
        expect(field.value).toBe("order message");
        expect(body.appendChild).toHaveBeenCalledWith(field);
        expect(execCommand).toHaveBeenCalledWith("copy");
        expect(field.remove).toHaveBeenCalled();
    });

    it("uses the fallback on a page that is not secure (plain http)", async () => {
        const field = makeField();
        vi.stubGlobal("window", { isSecureContext: false });
        vi.stubGlobal("navigator", {});
        vi.stubGlobal("document", {
            activeElement: null,
            body: { appendChild: vi.fn() },
            createElement: () => field,
            execCommand: vi.fn().mockReturnValue(true),
        });

        await expect(copyText("x")).resolves.toBe(true);
    });

    it("reports failure when nothing can copy", async () => {
        const field = makeField();
        vi.stubGlobal("window", { isSecureContext: true });
        vi.stubGlobal("navigator", {
            clipboard: { writeText: vi.fn().mockRejectedValue(new Error("no")) },
        });
        vi.stubGlobal("document", {
            activeElement: null,
            body: { appendChild: vi.fn() },
            createElement: () => field,
            execCommand: vi.fn().mockReturnValue(false),
        });

        await expect(copyText("x")).resolves.toBe(false);
    });

    it("reports failure outside a browser", async () => {
        await expect(copyText("x")).resolves.toBe(false);
    });
});
