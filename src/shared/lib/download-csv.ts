export type CsvCell = string | number | boolean | null | undefined;

export function downloadCsv(
    fileName: string,
    headers: readonly string[],
    rows: readonly (readonly CsvCell[])[],
) {
    const escapeCell = (value: CsvCell) => {
        let text = value == null ? "" : String(value);

        if (typeof value === "string" && /^[\t\r ]*[=+\-@]/.test(text)) {
            text = `'${text}`;
        }

        return /[",\r\n]/.test(text)
            ? `"${text.replaceAll('"', '""')}"`
            : text;
    };

    const content = [headers, ...rows]
        .map((row) => row.map(escapeCell).join(","))
        .join("\r\n");
    const blob = new Blob([`\uFEFF${content}`], {
        type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `${fileName}-${date}.csv`;
    link.style.display = "none";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
