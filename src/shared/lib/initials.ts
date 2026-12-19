// New: avatar letters for a person. "Ana Cruz" -> "AC", "owner" -> "O".
// Handles extra spaces, a missing name and characters outside basic Latin.
export function getInitials(name: string | null | undefined, fallback = "A") {
    const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return fallback.charAt(0).toUpperCase();

    const first = Array.from(words[0])[0];
    const last = words.length > 1 ? Array.from(words[words.length - 1])[0] : "";
    return `${first}${last}`.toUpperCase();
}
