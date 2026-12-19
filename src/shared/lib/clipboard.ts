// shared/lib/clipboard.ts
export async function copyText(
    text: string | Promise<string>,
    container: HTMLElement | null = null,
): Promise<boolean> {
    // Modern path: must be *started* synchronously inside the click handler.
    try {
        if (navigator.clipboard && "ClipboardItem" in window) {
            const blob = Promise.resolve(text).then(
                (value) => new Blob([value], { type: "text/plain" }),
            );
            await navigator.clipboard.write([
                new ClipboardItem({ "text/plain": blob }),
            ]);
            return true;
        }
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(await text);
            return true;
        }
    } catch (error) {
        console.warn("Clipboard API failed:", error);
    }

    // Legacy fallback: append INSIDE the dialog so the focus trap
    // doesn't steal focus from the temporary textarea.
    try {
        const value = await text;
        const el = document.createElement("textarea");
        el.value = value;
        el.setAttribute("readonly", "");
        el.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
        (container ?? document.body).appendChild(el);
        el.focus();
        el.select();
        el.setSelectionRange(0, value.length);
        const ok = document.execCommand("copy");
        el.remove();
        return ok;
    } catch {
        return false;
    }
}